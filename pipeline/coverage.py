"""Step 3: count what is mapped and what is missing. Writes docs/coverage-data.json
and data/barriers/ramps-to-check.csv."""
import collections
import csv
import json

import numpy as np
import shapely
from scipy import ndimage
from shapely import STRtree
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from align import rasterize_roofs
from common import FT, ROOT, WGS84_SHIFT_X, WGS84_SHIFT_Z, local_to_sp, log, sp_to_lonlat
from layers import Grid, arcgis_polygons, area_polygon, buildings_3d, load_osm

ROADS = {"primary", "secondary", "tertiary", "residential", "unclassified", "trunk", "living_street"}
WALKS = {"footway", "path", "pedestrian", "cycleway"}
CHAPEL = ("College Street", "Temple Street", "Church Street")
SOUTH = ("Crown Street", "George Street", "Reverend Dr Martin Luther King Jr Boulevard", "South Frontage Road", "Congress Avenue")   # what College Street crosses south of Chapel Street
MEDICAL = (("South Frontage Road", "York Street"), ("Cedar Street", "York Street"), ("Congress Avenue", "Cedar Street"))   # the new corners of the medical school block
ANLYAN = (("Cedar Street", "Gilbert Street"), ("Howard Avenue", "Gilbert Street"), ("Howard Avenue", "Congress Avenue"))   # and those of the next one, round the Anlyan Center
YORK = (("York Street", "Reverend Dr Martin Luther King Jr Boulevard"), ("York Street", "George Street"), ("York Street", "Crown Street"), ("York Street", "Chapel Street"), ("Elm Street", "York Street"), ("Elm Street", "High Street"))   # York Street on to Elm Street, and Elm Street back to College Street
# The part of those two streets you can ride: metres from College Street towards Church Street, and south of Chapel Street. The line
# runs inside the buildings wherever it can, and otherwise along the back of the sidewalk. Side streets end about 45 m from the middle.
YORK_RIDE = [(-294.5, 437), (-294.5, 386), (-326, 386), (-326, 361), (-302, 361), (-293, 356), (-293, 297), (-326, 297), (-326, 271.5), (-293.5, 271.5), (-293.5, 253), (-301.5, 253), (-301.5, 180), (-326, 180),
             (-326, 155.5), (-293.5, 155.5), (-293.5, 139.5), (-298, 139.5), (-298, 116), (-293.5, 116), (-293.5, 111), (-297, 111), (-297, 73), (-301, 73), (-301, 34), (-308, 27), (-326, 31), (-326, 3), (-324, -3.5),
             (-298, -3.5), (-298, -57), (-294.5, -57), (-294.5, -70.7), (-296.5, -70.7), (-296.5, -109.5), (-294.5, -109.5), (-294.5, -118), (-304, -118), (-304, -235), (-295.5, -235), (-295.5, -250), (-299, -250), (-299, -262),
             (-326, -262), (-326, -306), (-309, -296), (-298, -296), (-298, -322), (-268, -322), (-268, -293), (-176.5, -293), (-176.5, -318), (-151, -318), (-151, -293), (-93.5, -293), (-93.5, -297.2), (-74.5, -297.2), (-74.5, -293), (-40, -293),
             (-40, -258.5), (-53.5, -258.5), (-53.5, -261.5), (-58.3, -261.5), (-58.3, -258.5), (-111.5, -258.5), (-111.5, -261.5), (-121.2, -261.5), (-121.2, -258.5), (-150, -258.5), (-150, -252), (-174, -252), (-174, -258.5),
             (-268, -258.5), (-268, -145), (-271.5, -145), (-271.5, -126), (-268, -126), (-268, -46), (-272, -46), (-272, -33), (-267, -33), (-267, -12), (-236, -12), (-236, 15.5), (-252, 15.5), (-252, 25), (-266, 25), (-266, 57),
             (-272.5, 57), (-272.5, 81), (-268, 81), (-268, 137), (-271, 137), (-271, 141), (-268, 141), (-268, 152), (-236, 152), (-236, 174), (-271.5, 174), (-271.5, 271.5), (-236, 271.5), (-236, 300), (-263, 300), (-263, 353),
             (-268, 353), (-268, 362), (-236, 362), (-236, 385.5), (-267.5, 385.5), (-267.5, 437)]
BUILT = ("Chapel", "Elm")                 # the streets whose corners with those three are in the game


def street(osm, name):
    return unary_union([osm.line(i) for i, t in osm.way_tags.items() if t.get("name") == name and "highway" in t])


def crossing_point(osm, a, b):
    c = street(osm, a).intersection(street(osm, b)).centroid
    return c.x, c.y


def to_wgs84(x, z):
    lon, lat = sp_to_lonlat(*local_to_sp(x - WGS84_SHIFT_X, z - WGS84_SHIFT_Z))
    return round(float(lat), 6), round(float(lon), 6)


def points_in(g, step=1.2):
    inner = g.buffer(-.8)
    g = inner if inner.area > 4 else g
    x0, z0, x1, z1 = g.bounds
    X, Z = np.meshgrid(np.arange(x0 + step / 2, x1, step), np.arange(z0 + step / 2, z1, step))
    m = shapely.contains_xy(g, X, Z)
    return X[m], Z[m]


def ground_at(dem, g):
    p = max(getattr(g, "geoms", [g]), key=lambda q: q.area)
    e = np.asarray(p.exterior.segmentize(2).coords)
    return dem.sample(e[:, 0], e[:, 1])


def heights(geoms, roofs, surface, dem):
    """Per outline: share covered by the 3D roofs, roof height (3D), roof height (surface raster), ground spread."""
    out = []
    for g in geoms:
        X, Z = points_in(g)
        if not len(X):
            out.append((0, np.nan, np.nan, np.nan, 0)); continue
        e = ground_at(dem, g); base = np.median(e)
        c, r = surface.index(X, Z)
        rr = roofs[np.clip(np.rint(r).astype(int), 0, roofs.shape[0] - 1), np.clip(np.rint(c).astype(int), 0, roofs.shape[1] - 1)]
        ok = ~np.isnan(rr)
        out.append((ok.mean(), np.median(rr[ok]) - base if ok.any() else np.nan,
                    np.median(surface.sample(X, Z, 0)) - base, np.nanmax(rr) - base if ok.any() else np.nan, np.ptp(e)))
    return np.array(out, float)


def sides(osm, area, walks, paving, where=None):
    """Walk along each road and look sideways, both ways, for a sidewalk before the first building."""
    lines = [osm.line(i) for i, t in osm.way_tags.items()
             if t.get("highway") in WALKS and t.get("footway") != "crossing" and osm.line(i) is not None]
    lt, wt, pt = STRtree(lines), STRtree(walks), STRtree(paving)
    res = collections.defaultdict(lambda: [0, 0, 0, 0, 0])      # looked, OSM, state sidewalk, neither, state sidewalk or other paving
    junctions = STRtree([Point(osm.nodes[n]) for n, t in osm.node_tags.items() if t.get("highway") in ("traffic_signals", "crossing")])
    for i, t in osm.way_tags.items():
        if t.get("highway") not in ROADS or not t.get("name"):
            continue
        l = osm.line(i)
        if l is None or not l.intersects(area):
            continue
        for s in np.arange(2.5, l.length, 5):
            p, q = l.interpolate(s - .5), l.interpolate(s + .5)
            m = np.array([(p.x + q.x) / 2, (p.y + q.y) / 2])
            if not area.contains(Point(m)) or (where is not None and not where.contains(Point(m))):
                continue
            if len(junctions.query(Point(m).buffer(9), "intersects")):
                continue                                         # inside a junction there is no sidewalk beside the road
            u = np.array([q.x - p.x, q.y - p.y]); u /= np.hypot(*u); n = np.array([-u[1], u[0]])
            for sign in (1, -1):
                ray = LineString([m, m + sign * 16 * n])
                hit_o = False
                for j in lt.query(ray, "intersects"):
                    a = lines[j].intersection(ray).centroid; d = lines[j].project(a)
                    v0, v1 = lines[j].interpolate(max(d - 1, 0)), lines[j].interpolate(d + 1)
                    v = np.array([v1.x - v0.x, v1.y - v0.y]); hit_o |= abs(v @ u) > .85 * np.hypot(*v)
                hit_s = any(walks[j].intersection(ray).length > .8 for j in wt.query(ray, "intersects"))
                k = res[t["name"]]
                k[0] += 1; k[1] += hit_o; k[2] += hit_s; k[3] += not (hit_o or hit_s); k[4] += hit_s or any(paving[j].intersection(ray).length > .8 for j in pt.query(ray, 'intersects'))
    return res


def college(osm, wide=45, past=45):
    """The part of College Street south of Chapel Street that is in the game: from the end of the first rectangle to just past Congress Avenue."""
    o, e, s = (np.array(crossing_point(osm, *k)) for k in (("Chapel Street", CHAPEL[0]), ("Chapel Street", CHAPEL[-1]), (CHAPEL[0], SOUTH[-1])))
    u = (e - o) / np.hypot(*(e - o)); n = np.array([-u[1], u[0]]); far = float((s - o) @ n) + past
    return Polygon([o + u * a + n * v for a, v in ((-wide, 44), (wide, 44), (wide, far), (-wide, far))])


def strip(p, q, left, right, before, after):
    """A straight band from p to q: so many metres wide on each side, and so much longer at each end."""
    u = (q - p) / np.hypot(*(q - p)); n = np.array([-u[1], u[0]]); return Polygon([p - u * before - n * left, q + u * after - n * left, q + u * after + n * right, p - u * before + n * right])


def medical(osm, past=45):
    """The streets round the block of the medical school: South Frontage Road, York, Cedar and Congress. Returns the part you
    can ride, a ring with a hole where the block is, and the middle lines of the streets. The edges run inside the buildings
    wherever they can."""
    c = lambda a, b: np.array(crossing_point(osm, a, b)); e, d, k = (c(*m) for m in MEDICAL); a, b = c("College Street", "South Frontage Road"), c("College Street", "Congress Avenue")
    turn = np.array(max((osm.line(i) for i, t in osm.way_tags.items() if t.get("name") == "Cedar Street" and t.get("tunnel")), key=lambda l: l.length).coords[-1])      # Cedar is straight as far as the far side of the second building over it
    ring = unary_union([strip(e, a, 28, 32, past, 0), strip(e, d, 17, 30, 0, past), strip(k, turn, 24, 24, past, 0), LineString([k + (turn - k) * .9, turn, d]).buffer(24, cap_style="flat", join_style="mitre"), strip(b, k, 26, 26, 0, past)])
    return ring, [LineString([e, a]), LineString([e, d]), LineString([k, turn, d]), LineString([b, k])]


def anlyan(osm, past=45):
    """The streets round the block of the Anlyan Center: Cedar, Gilbert, Howard and Congress. Returns the part you can ride and the middle lines, like medical()."""
    cc, (cg, gh, hc) = np.array(crossing_point(osm, "Congress Avenue", "Cedar Street")), (np.array(crossing_point(osm, *m)) for m in ANLYAN)
    ring = unary_union([strip(cc, cg, 24, 24, 0, past), strip(cg, gh, 13, 13, 0, 8), strip(gh, hc, 18, 23, past, past), strip(cc, hc, 26, 26, 0, past)])
    return ring, [LineString([cc, cg]), LineString([cg, gh]), LineString([gh, hc]), LineString([cc, hc])]


def york(osm):
    """York Street from the parking garage to just past Elm Street, and Elm Street back to College Street. Returns the part you can ride and the middle lines, like medical()."""
    o, e = (np.array(crossing_point(osm, "Chapel Street", s)) for s in (CHAPEL[0], CHAPEL[-1])); u = (e - o) / np.hypot(*(e - o)); n = np.array([-u[1], u[0]])
    south, corner, east = (np.array(crossing_point(osm, *k)) for k in (MEDICAL[0], YORK[4], ("Elm Street", CHAPEL[0])))
    return Polygon([o + u * a + n * v for a, v in YORK_RIDE]), [LineString([south, corner]), LineString([corner, east])]


def traced_blocks():
    """What was traced by hand on the streets built after College Street, as one. The later ones come last."""
    out = {}
    for f in ("medical-block", "anlyan-block", "york-street"):
        for k, v in json.loads((ROOT / f"data/overrides/{f}.json").read_text()).items():
            if isinstance(v, (list, dict)): out[k] = out[k] + v if isinstance(v, list) and k in out else {**out.get(k, {}), **v} if isinstance(v, dict) else v
    return out


def seen_crossings(osm, name="college-street"):
    """Crossings that are painted on the road in the aerial photo, but that the map has only as a point: [(id, crosses, line)]."""
    d = json.loads((ROOT / f"data/overrides/{name}.json").read_text()); o, e = (np.array(crossing_point(osm, "Chapel Street", s)) for s in (CHAPEL[0], CHAPEL[-1]))
    u = (e - o) / np.hypot(*(e - o)); n = np.array([-u[1], u[0]]); return [(c["id"], c["crosses"], LineString([o + u * a + n * v for a, v in c["line"]])) for c in d["crossings"]]


def crossing_ends(osm, area, road_surface):
    """Every place where a mapped crossing leaves the road, and what is known about the kerb there."""
    ways = [i for i, t in osm.way_tags.items() if t.get("footway") == "crossing" and len(osm.ways[i]) > 1]
    road_at = {n: t["name"] for i, t in osm.way_tags.items() if t.get("highway") in ROADS and t.get("name") for n in osm.ways[i]}
    ends = []
    for i in ways:
        nodes = osm.ways[i]
        on_road = [k for k, n in enumerate(nodes) if n in road_at]
        for k in on_road:
            for way in (nodes[k::-1], nodes[k:]):                # walk off the road in both directions
                run = [way[0]]
                for n in way[1:]:
                    if n in road_at:
                        break
                    run.append(n)
                if len(run) < 2:
                    continue
                line = LineString([osm.nodes[n] for n in run])
                p = line.interpolate(next((s for s in np.arange(0, line.length, .25)
                                           if not road_surface.contains(line.interpolate(s))), line.length))
                kerb = [osm.node_tags[n]["kerb"] for n in run if "kerb" in osm.node_tags.get(n, {})]
                if area.contains(p):
                    ends.append({"x": p.x, "z": p.y, "crosses": road_at[nodes[k]], "kerb": kerb[0] if kerb else None})
    return ways, ends


def kerb_step(dem, walks, roads, area, reach=1.5):
    """Height of the sidewalk above the road, read from the ground model along sidewalk edges that face a road."""
    P, N = [], []
    rt = STRtree(roads)
    for g in walks:
        for p in getattr(g, "geoms", [g]):
            r = np.asarray(p.exterior.segmentize(3).coords)
            for a, b in zip(r[:-1], r[1:]):
                v = b - a; L = np.hypot(*v)
                if L < 2: continue
                n = np.array([-v[1], v[0]]) / L; m = (a + b) / 2
                if p.contains(Point(m + .5 * n)): n = -n         # n points out of the sidewalk
                if area.contains(Point(m)) and len(rt.query(Point(m + 1.5 * n), "intersects")):
                    P.append(m); N.append(n)
    P, N = np.array(P), np.array(N)
    d = np.arange(-reach, reach + .01, .3)
    prof = np.stack([dem.sample(*(P + k * N).T) for k in d], 1)
    step = prof[:, 0] - prof[:, -1]
    return d, np.median(prof - prof[:, [-1]], 0), step


def why(tags, height):
    if tags.get("location") == "underground":
        return "underground"
    return "little or nothing there in spring 2023" if height < 2 else "standing in 2023 but no state outline"


def main():
    osm, area = load_osm(), area_polygon()
    surface, dem = Grid("surface", FT), Grid("dem", FT)
    roofs = rasterize_roofs(buildings_3d(), surface)
    out = {}
    pts = [crossing_point(osm, "Chapel Street", s) for s in CHAPEL]
    chapel_line = LineString(pts)
    chapel = chapel_line.buffer(45)
    inside = lambda g: area.contains(g.representative_point())

    # Buildings
    every = arcgis_polygons("footprints")
    raw = [(a, g, ok) for a, g, ok in every if inside(g)]
    foot = [g for _, g, _ in raw]
    imp = [(a["CateTitle"], g) for a, g, _ in arcgis_polygons("impervious")]
    imp_b = [g for k, g in imp if k == "building" and inside(g)]
    osm_b = [(i, t, g) for i, t, g in osm.areas(lambda t: "building" in t and t["building"] not in ("no",)) if inside(g)]
    U = unary_union([g for _, g, _ in every])            # includes outlines that straddle the edge
    h = heights(foot, roofs, surface, dem); ho = heights([g for *_, g in osm_b], roofs, surface, dem)
    big = [g for g in imp_b if g.area > 10]
    hp = heights(big, roofs, surface, dem)
    diff = h[:, 1] - h[:, 2]
    missing = []
    for (i, t, g), row in zip(osm_b, ho):
        if g.intersection(U).area < .2 * g.area and g.area > 20:
            missing.append({"osm": i, "name": t.get("name", ""), "area_m2": round(g.area), "levels": t.get("building:levels"),
                            "start_date": t.get("start_date"), "location": t.get("location") or t.get("layer"),
                            "lidar_height_2023_m": round(float(row[2]), 1), "kind": t["building"], "why": why(t, row[2]), "at": to_wgs84(*g.representative_point().coords[0])})
    in_block = collections.Counter()
    for g in foot:
        in_block[sum(o.representative_point().within(g) for *_, o in osm_b)] += 1
    out["buildings"] = {
        "state_outlines": len(foot), "state_area_m2": round(sum(g.area for g in foot)), "state_outlines_invalid": sum(not all(ok) for *_, ok in raw),
        "state_with_holes": sum(bool(p.interiors) for g in foot for p in getattr(g, "geoms", [g])),
        "state_measured_height_3d": int((h[:, 0] > .5).sum()),
        "height_check_within_1m": int((np.abs(diff) < 1).sum()), "height_check_median_diff_m": round(float(np.median(diff)), 2),
        "height_check_worst": [[round(float(v), 1) for v in h[k, 1:4]] + [round(foot[k].area), *to_wgs84(*foot[k].representative_point().coords[0])]
                               for k in np.argsort(-np.abs(diff))[:8]],
        "height_quantiles_m": np.percentile(h[:, 1], [0, 25, 50, 75, 100]).round(1).tolist(),
        "ground_fall_across_building_max_m": round(float(np.nanmax(h[:, 4])), 1),
        "osm_outlines": len(osm_b), "osm_with_height_or_storeys": sum(bool(t.get("height") or t.get("building:levels")) for _, t, _ in osm_b),
        "osm_measured_height_3d": int((ho[:, 0] > .5).sum()), "osm_buildings_per_state_outline": dict(sorted(in_block.items())),
        "paved_layer_building_pieces": len(imp_b),
        "paved_layer_pieces_over_10m2": len(big), "paved_layer_pieces_measured_height_3d": int((hp[:, 0] > .5).sum()),
        "paved_layer_pieces_height_from_lidar_surface": int((hp[:, 2] > 2).sum()),
        "chapel_paved_layer_pieces": sum(g.intersects(chapel) for g in big), "in_osm_but_not_state": sorted(missing, key=lambda m: -m["area_m2"]),
        "chapel_state_outlines": sum(g.intersects(chapel) for g in foot), "chapel_osm_outlines": sum(g.intersects(chapel) for *_, g in osm_b)}
    log("buildings", {k: v for k, v in out["buildings"].items() if k != "in_osm_but_not_state"})
    for m in out["buildings"]["in_osm_but_not_state"]:
        log("  ", m)

    # Churches on the Green
    green = max((g for _, t, g in osm.areas(lambda t: t.get("name") == "New Haven Green")), key=lambda g: g.area)
    ch = []
    for _, t, g in osm_b:
        if t["building"] == "church" and g.within(green):
            X, Z = points_in(g.buffer(1)); base = np.median(ground_at(dem, g))
            c, r = surface.index(X, Z); m3 = roofs[np.rint(r).astype(int), np.rint(c).astype(int)]
            ch.append({"name": t.get("name"), "roof_m": round(float(np.nanmedian(m3) - base), 1),
                       "top_in_3d_model_m": round(float(np.nanmax(m3) - base), 1), "top_in_lidar_m": round(float(surface.sample(X, Z, 0).max() - base), 1)})
    out["churches"] = ch; log("churches", ch)

    # Sidewalks
    walks = [g for k, g in imp if k == "sidewalk"]
    paving = [g for k, g in imp if k in ("pavement", "driveway", "parking")]
    for label, where in (("all", None), ("chapel", chapel_line.buffer(6))):
        res = sides(osm, area, walks, paving, where)
        tot = np.sum(list(res.values()), 0).tolist()
        out[f"sidewalks_{label}"] = {"looked": int(tot[0]), "osm_pct": round(100 * tot[1] / tot[0], 1), "state_pct": round(100 * tot[2] / tot[0], 1),
                                     "state_pct_with_other_paving": round(100 * tot[4] / tot[0], 1), "neither_pct": round(100 * tot[3] / tot[0], 1),
                                     "by_street": {k: {"metres_of_side": int(v[0] * 5), "osm_pct": round(100 * v[1] / v[0]), "state_pct": round(100 * v[2] / v[0]),
                                                       "neither_m": int(v[3] * 5)} for k, v in sorted(res.items()) if v[0] >= 6}}
        log("sidewalks", label, {k: v for k, v in out[f"sidewalks_{label}"].items() if k != "by_street"})

    # Crossings and kerbs
    roads = [g for k, g in imp if k == "road"]
    road_surface = unary_union([g for g in roads if g.intersects(area)]).intersection(area.buffer(20))
    shapely.prepare(road_surface)
    ways, ends = crossing_ends(osm, area, road_surface)
    here = [i for i in ways if area.contains(osm.line(i).centroid)]
    cn = [t for n, t in osm.node_tags.items() if t.get("highway") == "crossing" and area.contains(Point(osm.nodes[n]))]
    out["crossings"] = {"crossing_lines": len(here), "crossing_points": len(cn),
                        "crossing_points_with_tactile_tag": dict(collections.Counter(t.get("tactile_paving", "none") for t in cn)),
                        "crossing_types": dict(collections.Counter(t.get("crossing", "none") for t in cn)),
                        "ends": len(ends), "ends_with_kerb": sum(e["kerb"] is not None for e in ends), "kerb_values": dict(collections.Counter(e["kerb"] for e in ends)),
                        "chapel_ends": sum(chapel.contains(Point(e["x"], e["z"])) for e in ends),
                        "chapel_ends_with_kerb": sum(chapel.contains(Point(e["x"], e["z"])) and e["kerb"] is not None for e in ends),
                        "steps": sum(t.get("highway") == "steps" and area.contains(osm.line(i).centroid) for i, t in osm.way_tags.items())}
    log("crossings", json.dumps(out["crossings"], indent=1))
    strip = college(osm); more = unary_union([g for g in roads if g.intersects(strip)]).intersection(strip.buffer(20)); shapely.prepare(more)
    south = crossing_ends(osm, strip, more)[1]; ends_ = json.loads((ROOT / "data/overrides/college-street.json").read_text())["crossings"]; ends_ = {c["id"]: c["ends"] for c in ends_}
    for i, crosses, l in seen_crossings(osm):
        on = l.intersection(more); on = max(getattr(on, "geoms", [on]), key=lambda g: g.length)
        south += [{"x": p[0], "z": p[1], "crosses": crosses, "kerb": None, "id": f"ramp-college-{i}-{end}"} for p, end in zip((on.coords[0], on.coords[-1]), ends_[i])]
    ring = medical(osm)[0]; more = unary_union([g for g in roads if g.intersects(ring)]).intersection(ring.buffer(20)); shapely.prepare(more); drives = []
    for i, crosses, l in seen_crossings(osm, "medical-block"):      # the mouths of the hospital's drive, which the mapped sidewalk goes straight across
        on = l.intersection(more); on = max(getattr(on, "geoms", [on]), key=lambda g: g.length); drives += [{"x": p[0], "z": p[1], "crosses": crosses, "kerb": None, "id": f"ramp-york-{i}-{end}"} for p, end in zip((on.coords[0], on.coords[-1]), ("north", "south"))]
    old, ring = ring, anlyan(osm)[0].difference(ring); next_ = unary_union([g for g in roads if g.intersects(ring)]).intersection(ring.buffer(20)); shapely.prepare(next_)      # then the block of the Anlyan Center
    block = [e for e in crossing_ends(osm, ring.union(old), more.union(next_))[1] if old.contains(Point(e["x"], e["z"])) or ring.contains(Point(e["x"], e["z"]))] + drives
    before = unary_union([Point(e["x"], e["z"]).buffer(1) for e in (*ends, *south, *block) if area_built(osm).contains(Point(e["x"], e["z"]))]); part = york(osm)[0]      # then York and Elm Streets
    surface_ = unary_union([g for g in roads if g.intersects(part)]).intersection(part.buffer(20)); shapely.prepare(surface_)
    write_ramps(osm, ends, pts, south, block, [e for e in crossing_ends(osm, part, surface_)[1] if not before.contains(Point(e["x"], e["z"]))])

    # Ground
    d, prof, step = kerb_step(dem, walks, roads, area)
    in_area = shapely.contains_xy(area, *np.meshgrid(dem.x0 + (np.arange(dem.size[1]) + .5) * dem.cell, dem.z0 + (np.arange(dem.size[0]) + .5) * dem.cell))
    along = [float(dem.sample(np.array([p.x]), np.array([p.y]))[0]) for p in (chapel_line.interpolate(s) for s in np.arange(0, chapel_line.length, 10))]
    out["ground"] = {"cell_m": round(dem.cell, 3), "lowest_m": round(float(dem.a[in_area].min()), 1), "highest_m": round(float(dem.a[in_area].max()), 1),
                     "chapel_length_m": round(chapel_line.length), "chapel_heights_every_10m": [round(v, 2) for v in along],
                     "chapel_steepest_10m_pct": round(100 * float(np.abs(np.diff(along)).max()) / 10, 1),
                     "kerb_profile_offsets_m": d.round(1).tolist(), "kerb_profile_m": prof.astype(float).round(3).tolist(),
                     "kerb_edges": len(step), "kerb_step_median_m": round(float(np.median(step)), 3), "kerb_step_quartiles_m": np.percentile(step, [25, 75]).astype(float).round(3).tolist()}
    log("ground", out["ground"])

    # Trees
    trees = [Point(osm.nodes[n]) for n, t in osm.node_tags.items() if t.get("natural") == "tree"]
    x0, z0, x1, z1 = green.bounds
    X, Z = np.meshgrid(np.arange(x0, x1, 1.0), np.arange(z0, z1, 1.0))
    tall = ndimage.gaussian_filter(surface.sample(X, Z) - dem.sample(X, Z), 1)
    peaks = (tall == ndimage.maximum_filter(tall, 7)) & (tall > 6) & shapely.contains_xy(green, X, Z) & ~shapely.contains_xy(U.buffer(3), X, Z)
    out["trees"] = {"osm_in_area": sum(area.contains(p) for p in trees), "osm_on_green": sum(green.contains(p) for p in trees),
                    "lidar_tree_tops_on_green_estimate": int(peaks.sum()), "osm_on_chapel": sum(chapel.contains(p) for p in trees)}
    log("trees", out["trees"])
    (ROOT / "docs/coverage-data.json").write_text(json.dumps(out, indent=1) + "\n")


def area_built(osm):
    """What could be ridden before York Street was added."""
    o, e = (np.array(crossing_point(osm, "Chapel Street", s)) for s in (CHAPEL[0], CHAPEL[-1])); u = (e - o) / np.hypot(*(e - o)); n = np.array([-u[1], u[0]]); far = np.hypot(*(e - o)) + 45
    return unary_union([Polygon([o + u * a + n * v for a, v in ((-45, -323), (far, -323), (far, 45), (-45, 45))]), college(osm), medical(osm)[0], anlyan(osm)[0]])


def write_ramps(osm, ends, pts, south=(), block=(), last=()):
    """One line for each ramp, in the area built so far, that must be assumed because no source records the kerb."""
    rows = {}
    u = np.subtract(pts[-1], pts[0]); u = u / np.hypot(*u)       # along Chapel Street, roughly east
    corners = [(np.array(crossing_point(osm, f"{a} Street", f"{b} Street")), a.lower(), b.lower()) for a in BUILT for b in ("College", "Temple", "Church")]
    away = {}                                                      # crossings between two corners, numbered from the south
    for e in ends:
        if e["kerb"]: continue
        p = np.array([e["x"], e["z"]]); c, a, b = min(corners, key=lambda k: np.hypot(*(p - k[0])))
        side = lambda o: ("south" if (p - o) @ [-u[1], u[0]] > 0 else "north", "east" if (p - o) @ u > 0 else "west")
        if np.hypot(*(p - c)) <= 25: i = f"ramp-{a}-{b}-{''.join(side(c))}-crossing-{e['crosses'].split()[0].lower()}"
        else:
            q = p - pts[0]; along, across = q @ u, q @ [-u[1], u[0]]
            if not (-20 < along < 300 and -290 < across < 10): continue
            away.setdefault(e["crosses"], []).append((-across, side(np.array(crossing_point(osm, e["crosses"], "Chapel Street")))[1], e)); continue
        rows[i] = [i, *to_wgs84(*p), "ramp", "", "assumed: no map source records the kerb here", "", "", "guessed"]
    for name, found in away.items():
        for k, (d, way, e) in enumerate(sorted(found, key=lambda f: f[:2])):
            i = f"ramp-{name.split()[0].lower()}-midway-{d:.0f}m-{way}-crossing-{name.split()[0].lower()}"
            rows[i] = [i, *to_wgs84(e["x"], e["z"]), "ramp", "", "assumed: no map source records the kerb here", "", "", "guessed"]
    centres = [(np.array(crossing_point(osm, CHAPEL[0], s)), {"Reverend Dr Martin Luther King Jr Boulevard": "mlk", "South Frontage Road": "south-frontage"}.get(s, s.split()[0].lower())) for s in SOUTH]
    done = []
    for e in south:                                                # College Street, south of Chapel Street
        if e["kerb"]: continue
        p = np.array([e["x"], e["z"]]); c, b = min(centres, key=lambda k: np.hypot(*(p - k[0]))); crosses = "college" if e["crosses"] == CHAPEL[0] else b
        if np.hypot(*(p - c)) > 40: continue
        i = f"ramp-college-{b}-{'south' if (p - c) @ [-u[1], u[0]] > 0 else 'north'}{'east' if (p - c) @ u > 0 else 'west'}-crossing-{crosses}"
        i = e.get("id", i); assert i not in rows, i; done.append(p)
        rows[i] = [i, *to_wgs84(*p), "ramp", "", "assumed: no map source records the kerb here", "", "", "guessed"]
    short = lambda s: {"South Frontage Road": "south-frontage", "Reverend Dr Martin Luther King Jr Boulevard": "mlk"}.get(s, s.split()[0].lower())
    centres = [(np.array(crossing_point(osm, *m)), *map(short, m)) for m in (*MEDICAL, ("Congress Avenue", "Liberty Street"), *ANLYAN)]
    moved = traced_blocks()["ramps_moved"]
    for e in block:                                                # the streets round the medical school block
        if "id" in e: rows[e["id"]] = [e["id"], *to_wgs84(e["x"], e["z"]), "ramp", "", "assumed: no map source records the kerb here", "", "", "guessed"]; continue
        p = np.array([e["x"], e["z"]])
        if e["kerb"] or any(np.hypot(*(p - q)) < 1 for q in done): continue
        c, a, b = min(centres, key=lambda k: np.hypot(*(p - k[0]))); q = np.array([(p - c) @ u, (p - c) @ [-u[1], u[0]]])
        ways = ("west" if q[0] < 0 else "east", "north" if q[1] < 0 else "south"); corner = ways[int(abs(q[1]) > abs(q[0]))] if a in ("congress", "howard") else ways[1] + ways[0]      # these streets run at an angle, so their corners point north, east, south and west
        if b == "gilbert": g = np.array(anlyan(osm)[1][1].coords); corner = "west" if (p - c) @ [-(g[1] - g[0])[1], (g[1] - g[0])[0]] > 0 else "east"      # both ends are beside Gilbert Street
        if np.hypot(*(p - c)) > 30: a, b, corner = short(e["crosses"]), "midway", "north" if e["z"] < next(l.interpolate(l.project(Point(p))).y for l in medical(osm)[1] if l.distance(Point(p)) < 12) else "south"
        i = f"ramp-{a}-{b}-{corner}-crossing-{short(e['crosses'])}"; assert i not in rows, i
        for start, (along, across) in moved.items():
            if i.startswith(start): p = pts[0] + u * along + np.array([-u[1], u[0]]) * across
        rows[i] = [i, *to_wgs84(*p), "ramp", "", "assumed: no map source records the kerb here", "", "", "guessed"]
    centres = [(np.array(crossing_point(osm, *m)), *map(short, m)) for m in YORK]
    for e in last:                                                 # York Street on to Elm Street, and Elm Street back to College Street
        if e["kerb"]: continue
        p = np.array([e["x"], e["z"]]); c, a, b = min(centres, key=lambda k: np.hypot(*(p - k[0]))); ways = ("south" if (p - c) @ [-u[1], u[0]] > 0 else "north") + ("east" if (p - c) @ u > 0 else "west")
        if np.hypot(*(p - c)) > 30: a, b, ways = short(e["crosses"]), "midway", ways[5:]
        i = f"ramp-{a}-{b}-{ways}-crossing-{short(e['crosses'])}"; assert i not in rows, i
        for start, (along, across) in moved.items():
            if i.startswith(start): p = pts[0] + u * along + np.array([-u[1], u[0]]) * across
        rows[i] = [i, *to_wgs84(*p), "ramp", "", "assumed: no map source records the kerb here", "", "", "guessed"]
    rows = [rows[k] for k in sorted(rows)]
    with open(ROOT / "data/barriers/ramps-to-check.csv", "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["id", "lat", "lon", "type", "height_m", "source", "date", "photo", "status"]); w.writerows(rows)
    log(f"ramps to check: {len(rows)}")
    for r in rows:
        log("  ", r[0], r[1], r[2], r[8])


if __name__ == "__main__":
    main()
