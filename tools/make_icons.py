"""Draw the app icons (Swedish flag style) as PNG files. Standard library only.

Run:  python tools/make_icons.py
"""
import struct
import zlib
from pathlib import Path

BLUE = (0, 82, 147)
YELLOW = (254, 203, 0)
OUT = Path(__file__).resolve().parent.parent / "icons"


def png(path, size):
    # Full-bleed blue square with a yellow Nordic cross (safe for maskable icons).
    v_left, v_right = int(size * 0.34), int(size * 0.50)   # vertical bar
    h_top, h_bottom = int(size * 0.42), int(size * 0.58)   # horizontal bar
    rows = []
    for y in range(size):
        row = bytearray([0])  # filter type 0
        for x in range(size):
            cross = v_left <= x < v_right or h_top <= y < h_bottom
            row.extend(YELLOW if cross else BLUE)
        rows.append(bytes(row))
    raw = b"".join(rows)

    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    path.write_bytes(data)
    print("wrote", path.name, size)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    png(OUT / "icon-192.png", 192)
    png(OUT / "icon-512.png", 512)
    png(OUT / "apple-touch-icon.png", 180)
