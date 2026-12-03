"""Fetch only the Linux x86-64 release binary from Godot's pinned 1.27 GB template ZIP."""
import hashlib
import io
from pathlib import Path
import sys
import zipfile
import requests

target = Path(sys.argv[1]) / "linux_release.x86_64"
digest = "060227d541bda82ab1a49c1c6aac0365e5b33162d619bab23fa67e570945be0d"
if target.exists() and hashlib.sha256(target.read_bytes()).hexdigest() == digest:
    sys.exit(0)
source = "https://github.com/godotengine/godot/releases/download/4.5.1-stable/Godot_v4.5.1-stable_mono_export_templates.tpz"
redirect = requests.get(source, allow_redirects=False, timeout=30)
redirect.raise_for_status()
url = redirect.headers["Location"]

class TemplateZip(io.RawIOBase):
    size = 1276830924
    position = 0

    def seekable(self):
        return True

    def tell(self):
        return self.position

    def seek(self, offset, whence=0):
        self.position = (0, self.position, self.size)[whence] + offset
        return self.position

    def read(self, count=-1):
        remaining = self.size - self.position
        count = min(remaining, count) if count >= 0 else remaining
        if count <= 0:
            return b""
        interval = f"{self.position}-{self.position + count - 1}"
        with requests.get(url, headers={"Range": f"bytes={interval}"}, timeout=120, stream=True) as response:
            if response.status_code != 206 or response.headers.get("Content-Range") != f"bytes {interval}/{self.size}":
                raise RuntimeError("The template archive did not serve the requested byte range.")
            data = response.content
        self.position += len(data)
        return data

with zipfile.ZipFile(TemplateZip()) as archive:
    binary = archive.read("templates/linux_release.x86_64")
if hashlib.sha256(binary).hexdigest() != digest:
    raise ValueError("Linux export template checksum mismatch")
target.write_bytes(binary)
target.chmod(0o755)
