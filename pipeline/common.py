"""Shared settings and helpers for the map pipeline.

Local coordinates: metres, x = east, y = up, z = south, origin near the
centre of the New Haven Green. They are Connecticut State Plane coordinates
moved to that origin and scaled from US survey feet to metres, so state data
needs no rotation. "East" is therefore State Plane grid east, which is about
0.12 degrees away from true east here.
"""
from __future__ import annotations

import datetime
import gzip
import hashlib
import json
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
from pyproj import Transformer

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
BUILD = ROOT / "data" / "build"          # derived files, rebuilt, not committed
STUDY_AREA = ROOT / "data" / "study-area.json"

FT = 1200 / 3937                         # one US survey foot, in metres
STATE_PLANE = 6434                       # NAD83(2011) / Connecticut (ftUS)
USER_AGENT = "small-area-map-extract/0.1 (one-off clipped download, cached)"

# Where to start looking, from the project brief. Only used to find the named
# streets. The study area itself comes from those streets.
SEED_LAT, SEED_LON = 41.308, -72.926

# Origin of local coordinates in State Plane feet: the seed point above,
# converted and rounded to a whole foot. Do not change it after tiles exist.
ORIGIN_E_FT, ORIGIN_N_FT = 951645.0, 672999.0

# The one datum correction in the project, in metres (x east, z south).
# OpenStreetMap and the state's 3D building service use WGS84. The other state
# layers use NAD83(2011). Here the two differ by about a metre. These numbers
# are PROJ's published WGS84 (G1762) to NAD83(2011) shift at the Green, and
# pipeline/align.py confirms them against photos and lidar.
# See docs/decisions.md. Never add a second correction anywhere else.
WGS84_SHIFT_X, WGS84_SHIFT_Z = 0.09, 0.94

# Longitude/latitude to State Plane with no datum shift. Correct as it stands for
# NAD83 input. WGS84 input must go through wgs84_to_local, which adds the shift.
_to_sp = Transformer.from_pipeline(
    "+proj=pipeline +step +proj=unitconvert +xy_in=deg +xy_out=rad "
    "+step +proj=lcc +lat_0=40.8333333333333 +lon_0=-72.75 "
    "+lat_1=41.8666666666667 +lat_2=41.2 "
    "+x_0=304800.609601219 +y_0=152400.30480061 +ellps=GRS80 "
    "+step +proj=unitconvert +xy_in=m +xy_out=us-ft"
)


def lonlat_to_sp(lon, lat):
    """Longitude/latitude in degrees to State Plane feet (E, N)."""
    return _to_sp.transform(np.asarray(lon, float), np.asarray(lat, float))


def sp_to_lonlat(e, n):
    return _to_sp.transform(np.asarray(e, float), np.asarray(n, float), direction="INVERSE")


def sp_to_local(e, n):
    """State Plane feet to local metres (x east, z south)."""
    return (np.asarray(e, float) - ORIGIN_E_FT) * FT, -(np.asarray(n, float) - ORIGIN_N_FT) * FT


def local_to_sp(x, z):
    return np.asarray(x, float) / FT + ORIGIN_E_FT, -np.asarray(z, float) / FT + ORIGIN_N_FT


def wgs84_to_local(lon, lat, corrected=True):
    """WGS84 longitude/latitude to local metres. corrected=False is only for measuring the shift."""
    x, z = sp_to_local(*lonlat_to_sp(lon, lat))
    return (x + WGS84_SHIFT_X, z + WGS84_SHIFT_Z) if corrected else (x, z)


def log(*a):
    print(*a, flush=True)


def fetch(url, dest, *, params=None, layer="", area=None, refresh=False, agent=USER_AGENT):
    """Download once to data/raw and write a .source.json file next to it.

    Raw files are data only and are never edited or executed.
    """
    dest = RAW / dest
    side = dest.with_name(dest.name + ".source.json")
    if dest.exists() and side.exists() and not refresh:
        old = json.loads(side.read_text())
        if old["url"] == url and old["params"] == json.loads(json.dumps(params or {})):
            return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    query = urllib.parse.urlencode(params or {})
    full = f"{url}?{query}" if query else url
    body = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(full, headers={"User-Agent": agent, "Accept-Encoding": "gzip"})
            with urllib.request.urlopen(req, timeout=180) as r:
                body = r.read()
                if r.headers.get("Content-Encoding") == "gzip" or body[:2] == b"\x1f\x8b":
                    body = gzip.decompress(body)
            break
        except (urllib.error.URLError, TimeoutError, ConnectionError) as e:
            if isinstance(e, urllib.error.HTTPError) and e.code in (400, 403, 404):
                raise
            log(f"  retrying {dest.name}: {e}")
            time.sleep(3 * 2 ** attempt)
    if body is None:
        raise RuntimeError(f"Could not download {full}")
    # Some servers report errors inside a normal-looking reply.
    if body[:9] == b'{"error":' or body.lstrip()[:5].lower() in (b"<html", b"<!doc") or b"<!DOCTYPE html" in body[:200]:
        raise RuntimeError(f"Server error for {full}: {body[:300]!r}")
    dest.write_bytes(body)
    side.write_text(json.dumps({
        "layer": layer, "url": url, "params": params or {}, "bytes": len(body),
        "sha256": hashlib.sha256(body).hexdigest(),
        "retrieved": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), **({"area": area} if area else {}),
    }, indent=1) + "\n")
    log(f"  {dest.relative_to(ROOT)}  {len(body) / 1e6:.2f} MB")
    time.sleep(0.3)                      # be polite to public servers
    return dest


def study_area():
    return json.loads(STUDY_AREA.read_text())
