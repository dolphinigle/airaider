"""Measure pixel-exact lossless WebP on immutable 8-bit room PNGs."""
import argparse
import ctypes
import hashlib
import importlib.util
import io
import json
import os
import signal
from pathlib import Path
import stat
import struct
from tempfile import TemporaryDirectory
import time
import numpy as np
from PIL import Image


BULK_SCRIPT = next(Path(__file__).resolve().parents[1].glob('E-0398*/bulk.py'))
BULK_SPEC = importlib.util.spec_from_file_location('location_bulk', BULK_SCRIPT)
BULK = importlib.util.module_from_spec(BULK_SPEC)
BULK_SPEC.loader.exec_module(BULK)

LIBRARY = ctypes.CDLL(str(Path(__file__).parent / 'raw/exact-webp.so'))
LIBRARY.encode_exact_rgba.argtypes = (
    ctypes.c_char_p, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_float,
    ctypes.POINTER(ctypes.c_void_p),
)
LIBRARY.encode_exact_rgba.restype = ctypes.c_size_t
WEBP = ctypes.CDLL('libwebp.so.7')
WEBP.WebPFree.argtypes = (ctypes.c_void_p,)
WEBP.WebPFree.restype = None


def encode(source, method, quality):
    with Image.open(io.BytesIO(source)) as image:
        if image.mode not in ('RGB', 'RGBA') or source[24] != 8 or image.info:
            raise ValueError(f'Unsupported mode, bit depth or metadata: {image.mode}, {source[24]}, {list(image.info)}')
        rgba = image.convert('RGBA')
    expected = rgba.tobytes()
    result = ctypes.c_void_p()
    size = LIBRARY.encode_exact_rgba(expected, rgba.width, rgba.height, method, quality, ctypes.byref(result))
    if not size:
        raise ValueError('WebP encode failed')
    try:
        encoded = ctypes.string_at(result, size)
    finally:
        WEBP.WebPFree(result)
    with Image.open(io.BytesIO(encoded)) as decoded:
        if decoded.size != rgba.size or decoded.convert('RGBA').tobytes() != expected:
            raise ValueError('RGBA verification failed')
    return encoded


def png_chunks(source):
    offset = 8
    chunks = set()
    while offset < len(source):
        size, kind = struct.unpack_from('>I4s', source, offset)
        chunks.add(kind)
        offset += size + 12
    return chunks


def archive(path, encoded, original_info):
    destination = path.with_suffix('.webp')
    published = os.path.lexists(destination)
    if published and (destination.is_symlink() or not destination.is_file() or destination.read_bytes() != encoded):
        raise ValueError('Existing WebP differs from verified encoding')
    with TemporaryDirectory(dir=path.parent) as folder:
        staged_webp = Path(folder, 'image.webp')
        if not published:
            with staged_webp.open('wb') as stream:
                stream.write(encoded)
                stream.flush()
                os.fsync(stream.fileno())
            if staged_webp.read_bytes() != encoded:
                raise ValueError('Stored WebP bytes differ from verified encoding')
            os.chmod(staged_webp, stat.S_IMODE(original_info.st_mode))
            os.utime(staged_webp, ns=(original_info.st_atime_ns, original_info.st_mtime_ns))
        if path.lstat() != original_info:
            # Reading can update access time.
            current = path.lstat()
            if (current.st_ino, current.st_mtime_ns, current.st_ctime_ns, current.st_nlink) != (
                original_info.st_ino, original_info.st_mtime_ns, original_info.st_ctime_ns, original_info.st_nlink
            ):
                raise ValueError('PNG changed while encoding')
        staged_alias = Path(folder, 'legacy.png')
        staged_alias.symlink_to(destination.name)
        if not published:
            os.link(staged_webp, destination)
        directory_fd = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
        try:
            os.fsync(directory_fd)
            staged_alias.replace(path)
            os.fsync(directory_fd)
        finally:
            os.close(directory_fd)
    return original_info.st_blocks * 512 - destination.stat().st_blocks * 512


def check_original_cut(source, master):
    with Image.open(master) as image:
        original = image.convert('RGBA')
    alpha = np.asarray(original)[..., 3]
    regenerated = original if alpha.min() < 0.08 * 255 else BULK.key(original)[0]
    with Image.open(io.BytesIO(source)) as expected:
        if regenerated.size != expected.size or regenerated.tobytes() != expected.convert('RGBA').tobytes():
            raise ValueError('Current cut differs from E-0398 reconstruction')


def restore(path):
    source = path.with_suffix('.webp')
    if not path.is_symlink() or path.readlink() != Path(source.name) or source.is_symlink():
        return
    info = source.stat()
    if not stat.S_ISREG(info.st_mode):
        raise ValueError('Expected regular WebP')
    with TemporaryDirectory(dir=path.parent) as folder:
        staged = Path(folder, 'restored.png')
        with Image.open(source) as image:
            image.convert('RGBA').save(staged)
            with Image.open(staged) as recovered:
                if image.convert('RGBA').tobytes() != recovered.tobytes():
                    raise ValueError('Restored PNG pixels differ')
        os.chmod(staged, stat.S_IMODE(info.st_mode))
        os.utime(staged, ns=(info.st_atime_ns, info.st_mtime_ns))
        staged.replace(path)
        source.unlink()
    print(f'{path} restored', flush=True)


def candidates(root, registry):
    active = {site['dir'] for site in json.loads(registry.read_text())['locations']}
    for path in sorted(root.glob('*/*/cut/room-*.png')):
        site = path.parent.parent
        if site.relative_to(root).as_posix() in active and (site / 'raw' / path.name).is_file():
            yield path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--method', type=int, default=0)
    parser.add_argument('--quality', type=int, default=0)
    parser.add_argument('--root', type=Path)
    parser.add_argument('--registry', type=Path)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--apply', action='store_true')
    action.add_argument('--restore', action='store_true')
    parser.add_argument('--limit', type=int)
    parser.add_argument('inputs', nargs='*', type=Path)
    args = parser.parse_args()
    if args.root and not args.registry:
        parser.error('--root requires --registry')
    if (args.apply or args.restore) and not args.root:
        parser.error('--apply and --restore require the managed --root and --registry')
    paths = candidates(args.root, args.registry) if args.root else args.inputs
    count = saved = 0
    stopping = False

    def stop_after_current_room(_signal, _frame):
        nonlocal stopping
        stopping = True

    if args.apply or args.restore:
        signal.signal(signal.SIGTERM, stop_after_current_room)
        signal.signal(signal.SIGINT, stop_after_current_room)
    for path in paths:
        if stopping:
            break
        if args.restore:
            restore(path)
            continue
        original = path.lstat()
        if args.apply and (
            not stat.S_ISREG(original.st_mode)
            or original.st_nlink != 1
            or original.st_uid != os.getuid()
            or original.st_gid != os.getgid()
            or os.listxattr(path)
        ):
            continue
        start = time.monotonic()
        source = path.read_bytes()
        try:
            if png_chunks(source) - {b'IHDR', b'IDAT', b'IEND'}:
                raise ValueError(f'PNG has additional chunks {png_chunks(source)}')
            if args.root:
                check_original_cut(source, path.parent.parent / 'raw' / path.name)
            encoded = encode(source, args.method, args.quality)
            if len(encoded) + 4096 >= len(source):
                raise ValueError('WebP savings below one allocation block')
            reclaimed = archive(path, encoded, original) if args.apply else 0
        except ValueError as error:
            print(f'{path}\tSKIP\t{error}', flush=True)
            continue
        print(
            f'{path}\t{len(source)}\t{len(encoded)}\t{reclaimed}\t'
            f'{hashlib.sha256(source).hexdigest()}\t{hashlib.sha256(encoded).hexdigest()}\t'
            f'{time.monotonic() - start:.3f}s',
            flush=True,
        )
        count += 1
        saved += reclaimed
        if args.limit and count >= args.limit:
            break
    print(f'{count} verified rooms, {saved} allocated bytes reclaimed', flush=True)


if __name__ == '__main__':
    main()
