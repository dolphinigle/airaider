"""The versioned encoder for newly prepared offline pose frames."""
import io
from pathlib import Path

from PIL import Image

POSE_DELIVERY_Q95 = 'webp-q95-v1'


def encode_pose(source, quality):
    buffer = io.BytesIO()
    source.save(buffer, format='WEBP', quality=quality, method=4, lossless=False)
    payload = buffer.getvalue()
    with Image.open(io.BytesIO(payload)) as packed:
        if packed.size != source.size or packed.convert('RGBA').getchannel('A').tobytes() != source.getchannel('A').tobytes():
            raise ValueError('Delivery encode changed dimensions or alpha')
    return payload


def write_q95_pose(source, filename):
    Path(filename).write_bytes(encode_pose(source, 95))
