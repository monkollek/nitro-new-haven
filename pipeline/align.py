"""Step 2: measure how well the layers line up. Writes data/build/alignment.json.

Method: take a layer's outlines, slide them over a second layer in small steps,
and find the offset where outlines sit best on real edges. An offset of (0, 0)
means the two layers already agree. Offsets are in metres, x east, z south, and
say how far the first layer must MOVE to fit the second. Each measurement is
repeated on four separate quarters of the area, and the spread is reported.
"""
import json

import numpy as np
from scipy import ndimage
from shapely import STRtree
from shapely.geometry import LineString

from common import BUILD, FT, RAW, log, lonlat_to_sp, sp_to_local
from layers import Grid, arcgis_polygons, area_polygon, buildings_3d, load_osm

RNG = np.random.default_rng(1)


def rings(g):
    for p in getattr(g, "geoms", [g]):
        if p.geom_type == "Polygon":
            yield np.asarray(p.exterior.coords)
            for h in p.interiors:
                yield np.asarray(h.coords)


def edge_points(geoms, step=1.0, min_len=4.0):
    """Points and unit normals along straight edges longer than min_len."""
    P, N = [], []
    for g in geoms:
        for r in rings(g):
            d = np.diff(r, axis=0); L = np.hypot(*d.T)
            for a, v, l in zip(r[:-1], d, L):
                if l >= min_len:
                    t = np.arange(.15 * l, .85 * l, step)[:, None]
                    u = v / l
                    P.append(a + t * u); N.append(np.broadcast_to([-u[1], u[0]], (len(t), 2)))
    return np.concatenate(P), np.concatenate(N)


def score(img, grid, P, N, sx, sz, half, cap):
    out = np.empty(len(sx))
    H, W = img.shape
    for i, (dx, dz) in enumerate(zip(sx, sz)):
        v = []
        for s in (half, -half):
            c, r = grid.index(P[:, 0] + dx + s * N[:, 0], P[:, 1] + dz + s * N[:, 1])
            v.append(img[np.clip(np.rint(r).astype(int), 0, H - 1), np.clip(np.rint(c).astype(int), 0, W - 1)])
        out[i] = np.minimum(np.abs(v[0].astype(np.float32) - v[1]), cap).mean()
    return out


def best_shift(img, grid, P, N, half=.35, cap=60, reach=3.0, most=16000):
    if len(P) > most:
        k = RNG.choice(len(P), most, replace=False); P, N = P[k], N[k]
    c = np.zeros(2)
    for r, st in ((reach, .3), (.4, .1)):
        g = np.arange(-r, r + 1e-6, st)
        X, Z = [m.ravel() for m in np.meshgrid(g + c[0], g + c[1])]
        s = score(img, grid, P, N, X, Z, half, cap)
        if r == reach:
            contrast = float(s.max() / np.median(s))
        c = np.array([X[s.argmax()], Z[s.argmax()]])
    return c, contrast


def measure(name, img, grid, geoms, **kw):
    P, N = edge_points(geoms)
    c, contrast = best_shift(img, grid, P, N, **kw)
    mid = np.median(P, axis=0); quarters = []
    for a in (0, 1):
        for b in (0, 1):
            m = ((P[:, 0] > mid[0]) == a) & ((P[:, 1] > mid[1]) == b)
            quarters.append(best_shift(img, grid, P[m], N[m], **kw)[0])
    q = np.array(quarters)
    res = {"move_x_m": round(float(c[0]), 2), "move_z_m": round(float(c[1]), 2),
           "quarters_m": q.round(2).tolist(), "peak_contrast": round(contrast, 2), "edge_points": len(P)}
    log(f"  {name}: x {c[0]:+.2f}, z {c[1]:+.2f}  quarters {q.round(1).tolist()}  contrast {contrast:.2f}")
    return res


def pair_offsets(a, b, min_iou=.8):
    """Offsets between outlines of the same building drawn in two layers."""
    tree, d = STRtree(b), []
    for g in a:
        for j in tree.query(g):
            h = b[j]
            i = g.intersection(h).area
            if i and i / (g.area + h.area - i) >= min_iou:
                ba, bb = g.bounds, h.bounds      # mid-points of the bounding boxes
                d.append([(bb[0] + bb[2] - ba[0] - ba[2]) / 2, (bb[1] + bb[3] - ba[1] - ba[3]) / 2])
    d = np.array(d)
    return {"pairs": len(d), "move_x_m": round(float(np.median(d[:, 0])), 2),
            "move_z_m": round(float(np.median(d[:, 1])), 2),
            "typical_scatter_m": round(float(np.median(np.hypot(*(d - np.median(d, 0)).T))), 2)}


def rasterize_roofs(batches, grid):
    """Highest roof at each cell of `grid`, from the 3D triangles (NaN where there is none). The batches take turns with the random points, so a new one never changes the older ones."""
    out = np.full(grid.size, -np.inf, np.float32)
    for tris in batches: sample_roofs(tris, grid, out)
    out[np.isinf(out)] = np.nan
    return out


def sample_roofs(tris, grid, out):
    n = np.cross(tris[:, 1] - tris[:, 0], tris[:, 2] - tris[:, 0])
    up = np.abs(n[:, 1]) > .05 * np.linalg.norm(n, axis=1)
    t = tris[up]
    area = np.abs(n[up, 1]) / 2
    count = np.ceil(area / (grid.cell ** 2) * 5).astype(int) + 3
    k = np.repeat(np.arange(len(t)), count)
    r1, r2 = np.sqrt(RNG.random(len(k)))[:, None], RNG.random(len(k))[:, None]
    p = t[k, 0] * (1 - r1) + t[k, 1] * r1 * (1 - r2) + t[k, 2] * r1 * r2
    c, r = grid.index(p[:, 0], p[:, 2])
    c, r = np.rint(c).astype(int), np.rint(r).astype(int)
    ok = (c >= 0) & (r >= 0) & (c < out.shape[1]) & (r < out.shape[0])
    np.maximum.at(out, (r[ok], c[ok]), p[ok, 1].astype(np.float32))


def main():
    area = area_polygon().buffer(30)
    inside = lambda gs: [g for g in gs if g.intersects(area)]
    foot = inside([g for _, g, _ in arcgis_polygons("footprints")])
    imp = arcgis_polygons("impervious")
    imp_b = inside([g for a, g, _ in imp if a["CateTitle"] == "building"])
    walks = inside([g for a, g, _ in imp if a["CateTitle"] == "sidewalk"])
    osm_b, osm_all = {}, {}
    for state, fix in (("before", False), ("after", True)):
        osm_all[state] = load_osm(corrected=fix)
        osm_b[state] = inside([g for _, t, g in osm_all[state].areas(lambda t: "building" in t)])
    out = {}

    log("Against aerial photos")
    ortho = Grid("ortho")
    rgb = ortho.a
    grey = ((rgb[0].astype(np.uint16) + rgb[1] * 2 + rgb[2]) // 4).astype(np.uint8)
    grey = ndimage.uniform_filter(grey, 3)
    ortho.a = rgb = None
    out["State building outlines -> photos"] = measure("state outlines", grey, ortho, foot)
    out["State paved-layer buildings -> photos"] = measure("paved-layer buildings", grey, ortho, imp_b)
    out["State sidewalks -> photos"] = measure("state sidewalks", grey, ortho, walks)

    surface = Grid("surface", FT)
    dem = Grid("dem", FT)
    log("Against lidar")
    out["State building outlines -> lidar surface"] = measure("state outlines", surface.a, surface, foot, half=1.2, cap=6)
    out["State sidewalks -> kerb step in ground model"] = measure("state sidewalks", dem.a, dem, walks, half=.6, cap=.2)

    for state in ("before", "after"):
        log(f"WGS84 layers, {state} the datum correction")
        roofs = np.nan_to_num(rasterize_roofs(buildings_3d(corrected=state == "after"), surface), nan=0)
        n = f" ({state} correction)"
        b = osm_b[state]
        out["OSM buildings -> photos" + n] = measure("OSM buildings -> photos", grey, ortho, b)
        out["OSM buildings -> lidar surface" + n] = measure("OSM buildings -> lidar", surface.a, surface, b, half=1.2, cap=6)
        out["OSM buildings -> state outlines" + n] = pair_offsets(b, foot)
        out["OSM sidewalks -> state sidewalks" + n] = sidewalk_offset(osm_all[state], walks, area)
        # Measured with the outlines moving, so the sign is flipped to say how far the 3D layer must move.
        m = measure("state outlines -> 3D buildings", roofs, surface, foot, half=1.2, cap=6)
        m.update(move_x_m=-m["move_x_m"], move_z_m=-m["move_z_m"], quarters_m=[[-v for v in q] for q in m["quarters_m"]])
        out["3D buildings -> state outlines" + n] = m
        for k in ("OSM buildings -> state outlines", "OSM sidewalks -> state sidewalks"):
            log(f"  {k}: {out[k + n]}")

    log("Surveyed towers against lidar")
    out["surveyed points"] = towers(surface)
    BUILD.mkdir(exist_ok=True)
    (BUILD / "alignment.json").write_text(json.dumps(out, indent=1) + "\n")


def sidewalk_offset(osm, walks, area):
    """Cut across each mapped sidewalk line and compare it with the middle of the paved strip."""
    tree = STRtree(walks)
    A, b = [], []
    for i, t in osm.way_tags.items():
        if t.get("footway") != "sidewalk":
            continue
        l = osm.line(i)
        if l is None or not l.intersects(area):
            continue
        for s in np.arange(5, l.length - 5, 5):
            p, q = l.interpolate(s - .5), l.interpolate(s + .5)
            u = np.array([q.x - p.x, q.y - p.y]); u /= np.hypot(*u) or 1
            n = np.array([-u[1], u[0]]); m = np.array([(p.x + q.x) / 2, (p.y + q.y) / 2])
            cut = LineString([m - 5 * n, m + 5 * n])
            for j in tree.query(cut):
                x = walks[j].intersection(cut)
                if x.geom_type == "LineString" and 1.2 < x.length < 4.5:   # a plain strip, not a plaza
                    c = np.array(x.centroid.coords[0]) - m
                    if abs(c @ n) < 3:
                        A.append(n); b.append(c @ n)
    A, b = np.array(A), np.array(b)
    w = np.ones(len(b), bool)
    for _ in range(4):
        s = np.linalg.lstsq(A[w], b[w], rcond=None)[0]
        r = b - A @ s
        w = np.abs(r) < 2.5 * np.median(np.abs(r)) * 1.48
    return {"cuts": len(b), "move_x_m": round(float(s[0]), 2), "move_z_m": round(float(s[1]), 2),
            "typical_error_before_m": round(float(np.median(np.abs(b))), 2),
            "typical_error_after_m": round(float(np.median(np.abs(r))), 2)}


def towers(surface):
    """Church spires and towers surveyed by the National Geodetic Survey: the lidar peak should be there."""
    out = []
    for m in json.load(open(RAW / "ngs/marks.json")):
        if m.get("posOrder") not in ("1", "2", "3") or "SPIRE" not in m["name"] + "SPIRE" * ("TOWER" in m["name"]):
            continue
        x, z = sp_to_local(*lonlat_to_sp(float(m["lon"]), float(m["lat"])))
        c, r = surface.index(x, z)
        c, r, k = int(round(float(c))), int(round(float(r))), 5
        w = surface.a[r - k:r + k + 1, c - k:c + k + 1]
        if w.shape != (2 * k + 1, 2 * k + 1):
            continue
        top = w > w.max() - 3                    # centre of the top 3 metres
        rr, cc = np.nonzero(top)
        px = surface.x0 + (c - k + cc.mean() + .5) * surface.cell
        pz = surface.z0 + (r - k + rr.mean() + .5) * surface.cell
        out.append({"name": m["name"], "pid": m["pid"], "x": round(float(x), 2), "z": round(float(z), 2),
                    "lidar_minus_survey_x_m": round(float(px - x), 2), "lidar_minus_survey_z_m": round(float(pz - z), 2),
                    "lidar_top_m": round(float(w.max()), 1)})
        log(f"  {out[-1]}")
    return out


if __name__ == "__main__":
    main()
