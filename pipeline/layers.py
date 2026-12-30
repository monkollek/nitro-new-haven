"""Load the downloaded layers in local metres. Read-only: nothing here changes raw files."""
import glob
import json
import struct

import numpy as np
import rasterio
from pyproj import Transformer
from rasterio.merge import merge
from scipy import ndimage
from shapely.geometry import Polygon
from shapely.ops import unary_union

from common import FT, RAW, sp_to_local, study_area, wgs84_to_local
from osm import Osm

STATE = RAW / "state"


class Grid:
    """A north-up raster addressed in local metres."""

    def __init__(self, name, scale=1.0, dtype=None):
        src = [rasterio.open(f) for f in sorted(glob.glob(str(STATE / f"{name}-*-*.tif")))]
        if not src:
            raise SystemExit(f"No {name} raster. Run pipeline/fetch.py first.")
        for s in src:
            assert s.crs.to_epsg() == 6434, f"{s.name} is not in State Plane feet"
        a, t = merge(src)
        self.a = a if scale == 1.0 else a * np.float32(scale)
        self.a = self.a[0] if self.a.shape[0] == 1 else self.a
        self.cell = t.a * FT
        x0, z0 = sp_to_local(t.c, t.f)
        self.x0, self.z0 = float(x0), float(z0)

    @property
    def size(self):
        return self.a.shape[-2:]

    def index(self, x, z):
        """Fractional column and row, measured from the centre of the first cell."""
        return (np.asarray(x) - self.x0) / self.cell - .5, (np.asarray(z) - self.z0) / self.cell - .5

    def sample(self, x, z, order=1):
        c, r = self.index(x, z)
        return ndimage.map_coordinates(self.a, [np.ravel(r), np.ravel(c)], order=order,
                                       mode="nearest").reshape(np.shape(c))


def arcgis_polygons(prefix):
    """[(attributes, polygon)]. ArcGIS outer rings run clockwise, holes run the other way."""
    out, seen = [], set()
    for f in sorted(glob.glob(str(STATE / f"{prefix}-*.json"))):
        if f.endswith(".source.json"):
            continue
        d = json.load(open(f))
        assert d["spatialReference"].get("latestWkid") == 6434 or d["spatialReference"]["wkid"] in (6434, 103016)
        for ft in d["features"]:
            i = ft["attributes"].get("OBJECTID")      # the strips of one layer overlap a little
            if i is not None and i in seen: continue
            seen.add(i)
            outer, holes = [], []
            for ring in ft["geometry"]["rings"]:
                e, n = np.array(ring, float).T[:2]
                area = np.sum(e[:-1] * n[1:] - e[1:] * n[:-1])
                x, z = sp_to_local(e, n)
                if len(ring) >= 4:
                    (outer if area < 0 else holes).append(Polygon(np.c_[x, z]))
            g = unary_union([p if p.is_valid else p.buffer(0) for p in outer])
            if holes:
                g = g.difference(unary_union([p if p.is_valid else p.buffer(0) for p in holes]))
            if not g.is_empty:
                out.append((ft["attributes"], g, [p.is_valid for p in outer + holes]))
    return out


# The lists of 3D pieces, in batches. A new area gets a batch of its own at the end, so that the older ones are measured exactly as before
LEAVES = (("leaves", "leaves-college", "leaves-medical"), ("leaves-anlyan",))


def buildings_3d(corrected=True):
    """State 3D building triangles in local metres, one array (n, 3 corners, xyz) for each batch, y up in NAVD88 metres.

    Unlike the other state layers, this service was published in WGS84.
    """
    inv = Transformer.from_crs(3857, 4269, always_xy=True)
    return [triangles([l for n in names for l in json.load(open(STATE / f"buildings3d/{n}.json"))], inv, corrected) for names in LEAVES]


def triangles(leaves, inv, corrected):
    tris = []
    for leaf in leaves:
        b = (STATE / f"buildings3d/node-{leaf['index']}.bin").read_bytes()
        n = struct.unpack("<I", b[:4])[0]
        p = np.frombuffer(b, "<f4", n * 3, 8).reshape(-1, 3).astype(float) + leaf["center"]
        x, z = wgs84_to_local(*inv.transform(p[:, 0], p[:, 1]), corrected)
        tris.append(np.c_[x, p[:, 2], z].reshape(-1, 3, 3))
    return np.concatenate(tris)


def area_polygon():
    return Polygon(study_area()["area_local_m"])


def load_osm(corrected=True):
    return Osm(*(RAW / f"osm/{n}.osm" for n in ("new-haven", "college-south", "medical-west", "medical-south", "anlyan-south", "york-west")), corrected=corrected)
