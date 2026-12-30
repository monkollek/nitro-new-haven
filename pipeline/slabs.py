"""Which way the paving runs. Makes public/looks/slabs.bin from the ride data: for every square metre beside a kerb, the
direction of that street's kerb and where its rows of slabs begin. Only a picture is drawn from it: the chair never feels it.

    .venv/bin/python pipeline/slabs.py

Kerbs are grouped by street and side, so rows stay straight past a driveway or a corner that sticks out."""

import glob
import json
import math
import struct
import zlib
from pathlib import Path

import numpy as np
from scipy.spatial import cKDTree

ROOT = Path(__file__).resolve().parent.parent
CELL, SLAB, BESIDE, GAP = 1.0, 1.5, 14.0, 9.0  # metres: one square of the map, one slab, how far from a kerb the paving follows it, and a break in the kerb that is a crossing


def pieces(line):
    """A street's middle line in nearly straight parts."""
    out, start = [], 0
    for i in range(1, len(line)):
        last = i == len(line) - 1
        turn = 0 if last else math.degrees(abs(math.remainder(heading(line[i], line[i + 1]) - heading(line[start], line[i]), math.pi)))
        if last or turn > 5:
            if math.dist(line[start], line[i]) > 6:
                out.append((line[start], line[i]))
            start = i
    return out


def heading(a, b):
    return math.atan2(b[1] - a[1], b[0] - a[0])


def frames(kerbs, streets):
    """One frame per block and side: (ux, uz, along, across), and which one each long kerb belongs to."""
    parts = [(name, *p) for name, line in streets for p in pieces(line)]
    groups = {}
    for ax, az, bx, bz, *_ in kerbs:
        long, way, mid = math.hypot(bx - ax, bz - az), math.atan2(bz - az, bx - ax), ((ax + bx) / 2, (az + bz) / 2)
        if long < 3:
            continue
        best = None
        for n, (_, a, b) in enumerate(parts):
            h, l = heading(a, b), math.dist(a, b)
            if abs(math.degrees(math.remainder(h - way, math.pi))) > 8:
                continue
            u = (math.cos(h), math.sin(h))
            t = (mid[0] - a[0]) * u[0] + (mid[1] - a[1]) * u[1]
            v = -(mid[0] - a[0]) * u[1] + (mid[1] - a[1]) * u[0]
            miss = max(0, -t, t - l) + abs(v)
            if abs(v) < 16 and miss < 30 and (best is None or miss < best[0]):
                best = (miss, n, v > 0)
        key = best[1:] if best else ('alone', round(math.degrees(way % math.pi) / 6), round(mid[0] / 60), round(mid[1] / 60))
        groups.setdefault(key, []).append((ax, az, bx, bz, long, way, mid))
    # Each block has its own rows, because streets change width at a crossing
    blocks = {}
    for key, ks in groups.items():
        u = (math.cos(ks[0][5]), math.sin(ks[0][5]))
        spans = sorted((*sorted((k[0] * u[0] + k[1] * u[1], k[2] * u[0] + k[3] * u[1])), k) for k in ks)
        n, end = 0, spans[0][1]
        for lo, hi, k in spans:
            if lo - end > GAP:
                n += 1
            end = max(end, hi)
            blocks.setdefault((*key, n), []).append(k)
    out, seeds = [], []
    for key, ks in sorted(blocks.items(), key=lambda g: str(g[0])):
        c, s = sum(k[4] * math.cos(2 * k[5]) for k in ks), sum(k[4] * math.sin(2 * k[5]) for k in ks)
        w = math.atan2(s, c) / 2
        # The walk is on the far side of the kerb, seen from the street's middle line
        if key[0] != 'alone':
            a, b = parts[key[0]][1:]
            if math.cos(w - heading(a, b)) < 0:
                w += math.pi
            if not key[1]:
                w += math.pi
        u = (math.cos(w), math.sin(w))
        rows = sorted((-k[6][0] * u[1] + k[6][1] * u[0], k[4]) for k in ks)
        half, run = sum(r[1] for r in rows) / 2, 0
        for v, l in rows:
            run += l
            if run >= half:
                break
        out.append((u[0], u[1], 0.0, -(v + SLAB)))
        for ax, az, bx, bz, long, *_ in ks:
            n = max(2, int(long / 0.5))
            seeds += [(ax + (bx - ax) * i / n, az + (bz - az) * i / n, len(out)) for i in range(n + 1)]
    return out, np.array(seeds)


def main():
    ride = json.loads(zlib.decompress(Path(glob.glob(str(ROOT / 'public/world/ride-*.bin'))[0]).read_bytes()))
    chart = json.loads(Path(glob.glob(str(ROOT / 'public/world/map-*.json'))[0]).read_text())
    streets = [(s['name'], list(zip(s['line'][::2], s['line'][1::2]))) for s in chart['streets']]
    list_, seeds = frames(ride['kerbs'], streets)
    if len(list_) > 254:
        raise SystemExit(f'{len(list_)} frames do not fit in one byte')
    x0, z0 = math.floor(seeds[:, 0].min() - BESIDE), math.floor(seeds[:, 1].min() - BESIDE)
    cols, rows = math.ceil(seeds[:, 0].max() + BESIDE) - x0, math.ceil(seeds[:, 1].max() + BESIDE) - z0
    gx, gz = np.meshgrid(x0 + (np.arange(cols) + 0.5) * CELL, z0 + (np.arange(rows) + 0.5) * CELL)
    far, near = cKDTree(seeds[:, :2]).query(np.column_stack([gx.ravel(), gz.ravel()]), distance_upper_bound=BESIDE)
    ids = np.zeros(cols * rows, np.uint8)
    hit = np.isfinite(far)
    ids[hit] = seeds[near[hit], 2].astype(np.uint8)
    head = struct.pack('<iiiii', x0, z0, cols, rows, len(list_))
    body = np.array(list_, '<f4').tobytes() + ids.tobytes()
    file = ROOT / 'public/looks/slabs.bin'
    file.write_bytes(zlib.compress(head + body, 9))
    print(f'  {file.relative_to(ROOT)}: {len(list_)} block sides, {cols} x {rows} m, {file.stat().st_size / 1000:.0f} KB')


if __name__ == '__main__':
    main()
