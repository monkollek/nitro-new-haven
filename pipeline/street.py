"""Step 6: turn the map layers into clean shapes for the streets round the Green. Writes data/build/street-*.json.

What the game needs from a street is simple. The ground is one smooth surface, T. Everything that is
not road stands one kerb above it. Ramps are the places where that kerb fades to nothing. So
  height = T(x, z) + K(x, z),  with K = 0 on the road, 0.15 m elsewhere, and in between on a ramp.
State data and OpenStreetMap data go to separate files. scripts/build-tiles.mjs makes the tiles.
"""
import csv
import hashlib
import json

import numpy as np
import shapely
from scipy import ndimage, sparse
from scipy.sparse.linalg import spsolve
from shapely import STRtree
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import unary_union

from align import rasterize_roofs
from common import BUILD, FT, ROOT, local_to_sp, log, wgs84_to_local
from coverage import ANLYAN, CHAPEL, MEDICAL, SOUTH, WALKS, YORK, anlyan, college, crossing_point, ground_at, heights, medical, points_in, seen_crossings, to_wgs84, traced_blocks, york
from layers import Grid, arcgis_polygons, buildings_3d, load_osm

KERB = 0.15                              # brief: the default where the real height is unknown
LIDAR_KERB = 0.12                        # typical rise measured by coverage.py
CELL, TILE = 4, 100                      # ground grid and tile size, metres
SMOOTH = .03                             # how strongly the ground is kept even; see terrain()
BESIDE = 5                               # paving this close to a road is its sidewalk, metres
ODD = .05                                # metres off the fitted ground at which a height stops counting fully
RAMP = {"width": 1.5, "depth": 1.8, "flare": 1.0}
TRUNK = .33                              # the thickest trunk the chair can bump into, and a hair more
MOVE = 3.5                               # how far a mapped tree may be off, metres
PIT = 1.2                                # square of soil round a street tree that stands in paving, guessed
DRIVE = {"depth": 1.2, "flare": 0.6}
FRONT = 0.6                              # how far in front of a ramp stray kerb is smoothed away
FENCE = 1.0                              # fence height, guessed
STAIR = 2.4                              # width of a flight of stairs, guessed
# How far you can ride, measured along Chapel Street (a) and across it (v, south is positive). The streets here are a
# straight grid, so one rectangle holds the whole loop: Chapel, Church, Elm and College Streets, and the Green.
RIDE_ENDS, RIDE_NORTH, RIDE_SOUTH = 45, 323, 45
ELM = 278                                # Elm Street runs this far north of Chapel Street
# Old Campus, west of that rectangle (decision 157). The line runs inside the buildings wherever it can, and otherwise along the
# fence on High Street, across the two Elm Street gates, and across Chapel Street in front of Street Hall.
CAMPUS = [(-44, 16), (-122, 16), (-122, -20), (-130, -20), (-130, -45), (-145.6, -45), (-145.6, -111), (-141, -111), (-141, -156), (-144.4, -156), (-145.15, -186), (-145.35, -219), (-145.35, -259.6), (-44, -259.6)]
SEAT = 1.6, .6                           # length and depth of a bench, metres, guessed
PLINTH, LAMP = .7, .1                    # half the width of a statue's foot, and a lamp post, guessed
USUAL = 14.916                           # height of a building that nothing measures: the middle height on the first streets
SCENE = 265                              # how far from the loop anything is drawn
r3 = lambda v: round(float(v), 3)


class Frame:
    """Along Chapel Street (a, towards Church Street) and across it (v, towards the shops)."""

    def __init__(self, pts):
        self.o = np.array(pts[0]); d = np.subtract(pts[-1], pts[0]); self.length = float(np.hypot(*d))
        self.u = d / self.length; self.n = np.array([-self.u[1], self.u[0]])

    def world(self, a, v): return self.o + np.multiply.outer(a, self.u) + np.multiply.outer(v, self.n)
    def local(self, q): q = np.asarray(q, float) - self.o; return np.stack([q @ self.u, q @ self.n], -1)
    def rect(self, a0, v0, a1, v1): return Polygon(self.world(np.array([a0, a1, a1, a0]), np.array([v0, v0, v1, v1])))


def streets(osm):
    """The lines to measure along: Chapel Street (""), and the streets round the two blocks of the medical school, most of which run at an angle."""
    fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL]); d = traced_blocks()["frames"]
    return {"": fr, **{k: Frame(fr.world(*np.array(p, float).T)) for k, p in d.items()}}


def overrides(kind):
    """Everything of one kind in data/overrides. A file holds one, or a list of them."""
    for f in sorted((ROOT / "data/overrides").glob("*.json")):
        d = json.loads(f.read_text()); yield from (o for o in d.get("bridges", [d]) if o.get("kind") == kind)


def singles(g):
    """Every single shape inside g. Where outlines only touch, polygons can come back nested in a mixed collection."""
    return [q for p in g.geoms for q in singles(p)] if hasattr(g, "geoms") else [] if g.is_empty else [g]


def polys(g, least=0.02):
    """The polygons inside any shape, slivers left out, on a 1 mm grid so that rounding cannot make an edge cross itself."""
    g = shapely.set_precision(g, .001); found = [p for p in singles(g) if p.geom_type == "Polygon"]
    assert abs(sum(p.area for p in found) - g.area) < .01, "part of the ground was lost"
    return [p for p in found if p.area > least]


def lines(g):
    if g.is_empty: return []
    if g.geom_type in ("LineString", "LinearRing"): return [g]
    return [l for p in getattr(g, "geoms", []) for l in lines(p)]


def rings(p): return [[[r3(x), r3(z)] for x, z in r.coords[:-1]] for r in (p.exterior, *p.interiors)]


class Ramp:
    """A dropped kerb: flat to the road at the front, sloping sides, level with the sidewalk behind."""

    def __init__(self, ids, at, half, road, depth, flare, why):
        self.ids, self.w, self.D, self.F, self.W, self.why = ids, half, depth, flare, half + flare, why
        edge = min((l for l in lines(road.boundary)), key=lambda l: l.distance(at))
        s = edge.project(at)
        tangent = np.subtract(self._at(edge, s + half), self._at(edge, s - half)); self.t = tangent / np.hypot(*tangent)
        p = np.array(self._at(edge, s)); self.b = np.array([-self.t[1], self.t[0]])
        if road.contains(Point(p + self.b * .4)): self.b = -self.b                 # b points into the sidewalk
        # Start at the part of the kerb that sticks out furthest, so nothing hangs over the road.
        near = np.array([self._at(edge, s + k) for k in np.linspace(-half, half, 9)])
        self.p = p + self.b * min(0.0, float(((near - p) @ self.b).min()))

    @staticmethod
    def _at(edge, s): q = edge.interpolate(s % edge.length); return q.x, q.y

    def q(self, a, b): return tuple(self.p + self.t * a + self.b * b)

    def pieces(self):
        """Flat pieces, each with its height above T as [per x, per z, constant]. The last three carry the front edge
        a little further, in case the kerb line wiggles out in front of it."""
        w, W, D, f = self.w, self.W, self.D, -FRONT
        out = []
        for corners in ([(-w, 0, 0), (w, 0, 0), (W, D, KERB), (-W, D, KERB)], [(w, 0, 0), (W, 0, KERB), (W, D, KERB)], [(-w, 0, 0), (-W, D, KERB), (-W, 0, KERB)],
                        [(-w, f, 0), (w, f, 0), (w, 0, 0), (-w, 0, 0)], [(w, f, 0), (W, f, KERB), (W, 0, KERB), (w, 0, 0)], [(-w, f, 0), (-W, f, KERB), (-W, 0, KERB), (-w, 0, 0)]):
            m = np.array([[*self.q(a, b), 1] for a, b, _ in corners[:3]])
            out.append((Polygon([self.q(a, b) for a, b, _ in corners]), np.linalg.solve(m, [c[2] for c in corners[:3]])))
        return out

    @property
    def area(self): return Polygon([self.q(-self.W, -FRONT), self.q(self.W, -FRONT), self.q(self.W, self.D), self.q(-self.W, self.D)])


def mouths(edges, drive, solid):
    """The longest stretch of kerb straight in front of a driveway, across the sidewalk."""
    out = []
    for edge in lines(edges.intersection(drive.buffer(8))):
        d = np.arange(0, edge.length, .25); run = []
        for s in [*d, None]:
            ok = False
            if s is not None:
                p, q = (np.array(edge.interpolate(k).coords[0]) for k in (max(0, s - .4), min(edge.length, s + .4))); t = (q - p) / max(1e-9, np.hypot(*(q - p)))
                p = edge.interpolate(s); to = shapely.shortest_line(p, drive); w = np.subtract(to.coords[-1], to.coords[0])
                ok = to.length < 7 and abs(w @ t) <= .2 * to.length + .05 and not to.intersects(solid)
            if ok: run.append(s); continue
            if len(run) > 9: out.append(shapely.ops.substring(edge, run[0], run[-1]))
            run = []
    return sorted(out, key=lambda l: -l.length)[:1]


def make_ramps(road, drives):
    """Ramps come from the list of assumed positions. Two that would overlap at one corner become one."""
    rows = list(csv.DictReader(open(ROOT / "data/barriers/ramps-to-check.csv")))
    groups = [([r["id"]], [np.array(wgs84_to_local(float(r["lon"]), float(r["lat"])), float)]) for r in rows]

    def build(g):
        c = np.mean(g[1], 0); spread = max(np.hypot(*(p - q)) for p in g[1] for q in g[1])
        return Ramp(g[0], Point(c), RAMP["width"] / 2 + spread / 2, road, RAMP["depth"], RAMP["flare"], "assumed: no map source records the kerb here")
    while True:
        built = [build(g) for g in groups]
        hit = next(((i, j) for i in range(len(built)) for j in range(i) if built[i].area.intersects(built[j].area)), None)
        if not hit: break
        i, j = hit; a, b = groups[i], groups.pop(j) if j > i else groups[j]
        groups = [g for k, g in enumerate(groups) if k not in (i, j)] + [(b[0] + a[0], b[1] + a[1])]
    for name, line in drives:
        built.append(Ramp([name], line.interpolate(.5, normalized=True), line.length / 2, road, DRIVE["depth"], DRIVE["flare"], "a driveway is mapped here; that its kerb is lowered is assumed"))
    return built


def terrain(dem, road, paved, solid, steps, bounds, scene):
    """Smooth ground T on a 4 m grid. The kerb is taken out of the lidar here, and put back exactly by K.

    Every grid height is chosen together, so that the flat triangles between them fit the lidar as closely as they can.
    Roads and the sidewalks along them count most, then other paths, and lawns hardly at all. A steep bank behind a
    sidewalk then bends the lawn and not the sidewalk: a plain average over a few metres used to tilt it."""
    x0, z0, x1, z1 = bounds; step = .5; half = step / 2; nx, nz = (int((b - a) / CELL) + 1 for a, b in ((x0, x1), (z0, z1)))
    X, Z = np.meshgrid(np.arange(x0 + half, x1, step), np.arange(z0 + half, z1, step)); inside = lambda g: shapely.contains_xy(g, X, Z)
    here = inside(scene.buffer(4 * CELL)).ravel()      # nothing is drawn further out, so nothing needs to fit there
    h = (dem.sample(X, Z) - LIDAR_KERB * ~inside(road)).ravel()
    # The outer 40 cm of any paving is left out: the outlines and the lidar are not that exact, and a bank may start there
    firm = inside(unary_union([road.buffer(-.4), paved.buffer(-.4)]).difference(steps)); lawn = np.where(ndimage.distance_transform_edt(~firm) * step < 1.5 * CELL, .00005, .02)
    w = np.where(inside(solid.buffer(.5)), .001, np.where(firm & inside(road.buffer(BESIDE)), 1.0, np.where(firm, .02, np.where(inside(paved.union(road).difference(steps)), .01, lawn)))).ravel()   # ground under buildings is filled in, not measured
    odd = np.where(inside(road.buffer(2 * BESIDE)), ODD, 3 * ODD).ravel()
    h, w, odd = h[here], w[here], odd[here]
    c, r = (X.ravel()[here] - x0) / CELL, (Z.ravel()[here] - z0) / CELL; i, j = np.floor(c).astype(int), np.floor(r).astype(int); f, g = c - i, r - j
    k = j * nx + i; up = f >= g; n = np.arange(len(h))
    corners = np.r_[k, k + nx + 1, np.where(up, k + 1, k + nx)]; share = np.r_[1 - np.maximum(f, g), np.minimum(f, g), np.abs(f - g)]
    A = sparse.csr_matrix((share, (np.r_[n, n, n], corners)), (len(h), nx * nz))
    # A light pull towards even slopes: it smooths lidar noise, and carries the slope on where little was measured
    bend = lambda m: sparse.diags([1, -2, 1], [0, 1, 2], (m - 2, m)); D = sparse.vstack([sparse.kron(sparse.eye(nz), bend(nx)), sparse.kron(bend(nz), sparse.eye(nx))])
    even = SMOOTH * D.T @ D; trust = np.ones(len(h))
    # The slow part, about a minute and a half. The answer is kept, and used again as long as nothing that goes into it has changed
    mark = hashlib.sha256(b"".join(np.ascontiguousarray(v).tobytes() for v in (h, w, odd, c, r, np.array([x0, z0, nx, nz, SMOOTH, CELL])))).hexdigest(); kept = BUILD / "terrain-kept.npz"
    if kept.exists() and (old := np.load(kept))["mark"] == mark: log("ground: nothing changed, kept from last time"); return old["t"]
    for _ in range(4):     # where an outline reaches into the foot of a bank, those points stand far off the surface: count them less each time
        v = w * trust; t = spsolve((A.T @ sparse.diags(v) @ A + even).tocsc(), A.T @ (v * h)); trust = 1 / (1 + ((h - A @ t) / odd) ** 2) ** 2
    far = np.ones(nx * nz, bool); far[corners] = False; t[far] = np.median(h)      # flat where there is no scene, so it packs small
    np.savez(kept, mark=mark, t=t.reshape(nz, nx)); return t.reshape(nz, nx)


def ground_height(T, x0, z0, x, z):
    """T between grid points, using the same two triangles per cell as the game: split from (0,0) to (1,1)."""
    c, r = (np.asarray(x) - x0) / CELL, (np.asarray(z) - z0) / CELL
    i, j = np.clip(np.floor(c).astype(int), 0, T.shape[1] - 2), np.clip(np.floor(r).astype(int), 0, T.shape[0] - 2)
    f, g = c - i, r - j
    a, b, d, e = T[j, i], T[j, i + 1], T[j + 1, i], T[j + 1, i + 1]
    return np.where(f >= g, a + (b - a) * f + (e - b) * g, a + (e - d) * f + (d - a) * g)


def over_ground(T, x0, z0, g, top):
    """Cut a raised piece along the ground's own triangles, so that it comes out flat. `top` is its height as [per x, per z, constant].
    Gives each piece with its height above the ground."""
    b = g.bounds; out = []
    for j in range(int((b[1] - z0) // CELL), int((b[3] - z0) // CELL) + 1):
        for i in range(int((b[0] - x0) // CELL), int((b[2] - x0) // CELL) + 1):
            x, z = x0 + i * CELL, z0 + j * CELL
            for far in ((1, 0), (0, 1)):
                k = [(0, 0), far, (1, 1)]; at = np.array([[x + p * CELL, z + q * CELL, 1] for p, q in k]); part = g.intersection(Polygon(at[:, :2]))
                if part.area > 1e-4: out.append((part, np.asarray(top) - np.linalg.solve(at, [T[j + q, i + p] for p, q in k])))
    return out


def church(name, foot, surface, base, fr):
    """A plain body with a pitched roof, and a tower whose width at each height is read from lidar."""
    X, Z = points_in(foot.buffer(.6), .6); h = surface.sample(X, Z, 0) - base; q = fr.local(np.c_[X, Z])
    top = float(h.max()); core = q[h > 24]; c0, c1 = core.min(0), core.max(0); mid = (c0 + c1) / 2
    body = ~((q[:, 0] > c0[0] - 1.5) & (q[:, 0] < c1[0] + 1.5) & (q[:, 1] > c0[1] - 1.5) & (q[:, 1] < c1[1] + 1.5))
    eave, ridge = np.percentile(h[body & (h > 5)], [12, 97])
    b0, b1 = fr.local(np.asarray(foot.exterior.coords)).min(0), fr.local(np.asarray(foot.exterior.coords)).max(0)
    near = (np.abs(q - mid) < (c1 - c0) / 2 + .7).all(1)
    stages = []
    for lv in np.arange(eave - 1, top, 2.0):
        w = float(np.sqrt((near & (h > lv)).sum() * .36))
        stages.append([r3(lv), r3(min(w, stages[-1][1]) if stages else w)])
    stages[0][0] = 0.0
    # Corner pinnacles: the highest ground plan is hollow when only the corners reach it.
    hi = q[near & (h > top - 2.2)] - mid
    hollow = bool(len(hi) > 6 and np.median(np.abs(hi).max(1)) > .3 * (c1 - c0).max())
    return {"name": name, "eave": r3(eave), "ridge": r3(ridge), "top": r3(top), "body": rings(foot)[0], "roof": [[r3(v) for v in p] for p in fr.world(np.array([b0[0], b1[0], b1[0], b0[0]]), np.array([b0[1], b0[1], b1[1], b1[1]]))],
            "tower": [r3(v) for v in fr.world(mid[0], mid[1])], "axis": [r3(v) for v in fr.u], "stages": stages, "pinnacles": hollow}


def place_trees(osm, dem, surface, scene, ride, road, solid, built, paved, ramps, photo=()):
    """Trees: OpenStreetMap first, then lidar tree tops on the Green, as estimates. Returns them, and the squares of soil
    for street trees that have no planting beside them.

    OpenStreetMap places a tree to within a metre or three, which can put it in the middle of a sidewalk. Such a tree goes
    to the nearest planted ground, first of all the strip along the kerb. Without any nearby, it gets a square of soil."""
    green = max((g for _, t, g in osm.areas(lambda t: t.get("name") == "New Haven Green")), key=lambda g: g.area)
    for g in (road, solid): shapely.prepare(g)
    clear = lambda x, z, d: road.distance(Point(x, z)) > d and solid.distance(Point(x, z)) > d + .3
    trees = [(x, z, "osm") for n, t in sorted(osm.node_tags.items()) if t.get("natural") == "tree" for x, z in [osm.nodes[n]] if scene.contains(Point(x, z)) and clear(x, z, .3)]
    gx, gz = np.meshgrid(np.arange(green.bounds[0], green.bounds[2]), np.arange(green.bounds[1], green.bounds[3]))
    tall = ndimage.gaussian_filter(surface.sample(gx, gz) - dem.sample(gx, gz), 1)
    by_wall = built.buffer(3); shapely.prepare(by_wall)
    peak = (tall == ndimage.maximum_filter(tall, 7)) & (tall > 6) & shapely.contains_xy(green, gx, gz) & ~shapely.contains_xy(by_wall, gx, gz)
    walkable = paved.buffer(.9)                                                  # an estimated tree must never block a path
    for x, z in zip(gx[peak].tolist(), gz[peak].tolist()):
        if min(np.hypot(x - a, z - c) for a, c, _ in trees) > 5 and clear(x, z, 1) and scene.contains(Point(x, z)) and not walkable.contains(Point(x, z)): trees.append((x, z, "lidar"))
    for x, z in photo:      # street trees seen on the aerial photo, kept just clear of the road and of any wall
        for g in (road, solid):
            near = shapely.shortest_line(Point(x, z), g); d = near.length; to = np.array(near.coords[-1]) - (x, z)
            if g.contains(Point(x, z)): to = np.array(shapely.shortest_line(Point(x, z), g.boundary).coords[-1]) - (x, z); x, z = np.array((x, z)) + to * (1 + .55 / np.hypot(*to))
            elif d < .55: x, z = np.array((x, z)) - to * (.55 - d) / d
        if min(np.hypot(x - a, z - c) for a, c, _ in trees) > 3: trees.append((float(x), float(z), "photo"))
    out, pits, by_ramp, by_road, on_road = [], [], ramps.buffer(.5), road.buffer(3), road.buffer(.2)
    for x, z, src in trees:
        o = np.linspace(-2.5, 2.5, 7); ox, oz = np.meshgrid(x + o, z + o); h = float((surface.sample(ox, oz, 0) - dem.sample(ox, oz)).max())
        known = 4 < h < 32 and built.distance(Point(x, z)) > 3
        t = {"h": r3(h if known else 8), "from": src, "status": "guessed" if src == "lidar" else "mapped", "height_status": "mapped" if known else "guessed"}
        here = Point(x, z)
        if ride.contains(here) and paved.distance(here) < TRUNK:
            close = here.buffer(MOVE); room = close.difference(unary_union([paved.intersection(close.buffer(1)).buffer(TRUNK), road.intersection(close.buffer(1)).buffer(TRUNK), solid.intersection(close.buffer(1)).buffer(1), by_ramp]))
            strip = room.intersection(by_road); room = strip if not strip.is_empty else room
            if src != "photo" and not room.is_empty:
                to = shapely.shortest_line(here, room).coords[-1]; t["moved_m"] = r3(np.hypot(to[0] - x, to[1] - z)); x, z = to
            else: t["soil"] = "guessed"; pits.append(here.buffer(PIT / 2, cap_style="square").difference(on_road))
        out.append({"x": r3(x), "z": r3(z), **t})
    log(f"trees moved off the paving: {[t['moved_m'] for t in out if 'moved_m' in t]}; in a square of soil: {len(pits)}")
    return out, unary_union(pits)


def main():
    osm = load_osm(); dem, surface = Grid("dem", FT), Grid("surface", FT)
    pts = [crossing_point(osm, "Chapel Street", s) for s in CHAPEL]; fr = Frame(pts); L = fr.length
    scene = fr.rect(0, -ELM, L, 0).buffer(SCENE); campus = Polygon(fr.world(*np.array(CAMPUS, float).T)); ride = fr.rect(-RIDE_ENDS, -RIDE_NORTH, L + RIDE_ENDS, RIDE_SOUTH).union(campus)
    south = college(osm, RIDE_ENDS, RIDE_ENDS); far = float(fr.local(crossing_point(osm, "College Street", SOUTH[-1]))[1])      # College Street down to Congress Avenue
    scene = scene.union(fr.rect(-.5, 0, .5, far).buffer(SCENE)); ride = ride.union(south)
    ring, middles = medical(osm, RIDE_ENDS); next_, more = anlyan(osm, RIDE_ENDS); middles = middles + more; last, more = york(osm); middles = middles + more
    ride = unary_union([ride, ring, next_, last]); ride = Polygon(ride.exterior, [r for r in ride.interiors if Polygon(r).area > 500])      # the two blocks of the medical school, with the blocks themselves as holes
    scene = unary_union([scene, *[l.buffer(SCENE) for l in middles]]); scene = Polygon(scene.exterior)
    block = traced_blocks()
    marks = json.loads((ROOT / "data/overrides/landmarks.json").read_text())["landmarks"]; frames = streets(osm)
    own = lambda m: frames[m.get("street", "")]      # most are measured along Chapel Street, those of the medical school along their own street
    shape_of = lambda pts, m: Polygon(own(m).world(*np.array(pts, float).T))
    ride = unary_union([ride, *[shape_of(p, m) for m in marks for p in m.get("rides", [])]])      # forecourts and entrances you can ride up to
    seen = json.loads((ROOT / "data/overrides/college-street.json").read_text())
    b = scene.bounds; X0, Z0 = (int(np.floor(v / TILE)) * TILE for v in b[:2]); X1, Z1 = (int(np.ceil(v / TILE)) * TILE for v in b[2:])
    state = [(a["CateTitle"], g) for a, g, _ in arcgis_polygons("impervious") if g.intersects(scene)]
    of = lambda *k: unary_union([g for c, g in state if c in k])
    # Parking bays marked on the road surface are road. The church car park is not.
    chapel = fr.rect(-RIDE_ENDS, -9.5, L + RIDE_ENDS, 0)
    bays = [g for c, g in state if c == "parking" and g.intersection(chapel).area > .8 * g.area]
    # Strips that the state layer leaves empty but that are road, from data/overrides
    lanes = [Polygon(o["outline_m"]) for o in overrides("road")] + [shape_of(p, m) for m in marks for p in m.get("road", [])]
    road = unary_union([of("road"), *bays, *lanes]).buffer(.15, join_style=2).buffer(-.15, join_style=2)
    road = unary_union([Polygon(p.exterior, [r for r in p.interiors if Polygon(r).area > 3]) for p in polys(road, 5)]).simplify(.04)
    walks = road.intersection(unary_union([Polygon(o["outline_m"]) for o in overrides("pavement")])); road = road.difference(walks)      # paved like a road in the state's map, but closed to cars
    pieces = [g for c, g in state if c == "building" and g.area > 10]
    built = unary_union(pieces).buffer(.06, join_style=2).buffer(-.06, join_style=2).difference(road)
    bridges = [(Polygon(o["outline_m"]), o["underside_height_m"]) for o in overrides("bridge")]      # a building that crosses above a road
    under_road = [Polygon(o.get("road_m", o["outline_m"])).intersection(Polygon(o["outline_m"]).buffer(.2)) for o in overrides("bridge")]; under_walk = [Polygon(o["outline_m"]) for o in overrides("bridge") if "road_m" in o]      # and what lies under it: road, and sidewalks beside the road
    open_road = road; road = unary_union([road, *under_road]).buffer(.15, join_style=2).buffer(-.15, join_style=2)

    # The overhang on the south side, from data/overrides
    over = json.loads((ROOT / "data/overrides/south-chapel-overhang.json").read_text())
    half = fr.rect(160, 6, L, 14)
    walk = max((osm.line(i).intersection(half) for i, t in osm.way_tags.items() if t.get("highway") == "footway" and t.get("footway") != "crossing" and osm.line(i) is not None and osm.line(i).intersects(half)), key=lambda l: l.length)
    q = fr.local(np.concatenate([np.asarray(l.coords) for l in lines(walk)])); q = q[q[:, 0].argsort()]
    ends = np.r_[[[150, q[0, 1]]], q, [[L + 5, q[-1, 1]]]]; back = ends[::-1] + [0, over["wall_behind_walk_line_m"]]
    passage = Polygon(np.r_[fr.world(ends[:, 0], np.zeros(len(ends))), fr.world(back[:, 0], back[:, 1])]).intersection(built).buffer(0)
    log(f"overhang: {passage.area:.0f} m2 of sidewalk under the building")
    solid = built.difference(unary_union([passage, *[b for b, _ in bridges]])).buffer(-.02).buffer(.02)
    slivers = solid.difference(solid.buffer(-.15, join_style="mitre").buffer(.16, join_style="mitre")).intersection(unary_union([b for b, _ in bridges]).buffer(1))
    solid = solid.difference(unary_union([p.buffer(.03, join_style="mitre") for p in polys(slivers, .05) if p.area < 1]))      # paper-thin strips left between a building and what crosses above the road: they would block the sidewalk
    # Landmarks drawn from measured drawings: their real walls, where the state's outline is the roof edge or is off
    for m in marks:
        if not m["outline"]: continue
        wall = shape_of(m["outline"], m); old = unary_union([p for p in polys(solid) if p.intersects(wall)]) if m["id"].startswith("church") else own(m).rect(*m["clears"])
        solid = solid.difference(old.buffer(.05)).union(wall).buffer(-.02).buffer(.02)
    for m in marks:     # archways right through a building
        for p in m.get("passages", []): solid = solid.difference(fr.rect(*p))

    # Ground, by kind. What the state layer leaves empty is planted.
    names = {"w49989228": "Trinity", "w49989187": "Center", "w49989124": "United"}
    churches = {n: g for i, _, g in osm.areas(lambda t: t.get("building") == "church") if (n := names.get(i))}
    # Church walls are smoothed a little when drawn, so the ground runs 30 cm in under them and leaves no slits
    under = solid.intersection(unary_union([c.buffer(1.5) for c in churches.values()])); open_ = scene.difference(solid.difference(under.difference(under.buffer(-.3))))
    concrete = unary_union([of("sidewalk", "pavement", "driveway", "parking"), walks, *under_walk, *[fr.rect(*p) for m in marks for p in m.get("passages", [])], *[shape_of(p, m) for m in marks for p in m.get("paved", [])]]).difference(road)   # archways are paved from wall to wall, and forecourts up to the glass
    # Terraces, ramps and planting beds that stand higher than the ground round them, each a flat piece through three measured heights
    decks = [(d["kind"], shape_of(d["outline_m"], m).intersection(open_).difference(road), np.linalg.solve(np.c_[own(m).world(*np.array(d["heights_m"], float)[:, :2].T), np.ones(3)], np.array(d["heights_m"], float)[:, 2] + m["base"])) for m in marks for d in m.get("raised", [])]
    beds = unary_union([g for k, g, _ in decks if k == "grass"]); concrete = unary_union([concrete, *[g for k, g, _ in decks if k != "grass"]]).difference(beds)
    paths = [osm.line(i).buffer(1.0) for i, t in osm.way_tags.items() if t.get("highway") in WALKS and t.get("footway") != "crossing" and t.get("area") != "yes" and osm.line(i) is not None and osm.line(i).intersects(scene)]
    osm_walk = unary_union([passage, *paths]).intersection(open_).difference(road).difference(concrete.buffer(.25)).difference(beds).buffer(-.2).buffer(.2)
    osm_walk = unary_union([p for p in polys(osm_walk, 3)])
    # A strip of planting under a metre wide between two pavings is only a gap between two data sources.
    planted = open_.difference(road).difference(concrete).difference(osm_walk)
    osm_walk = osm_walk.union(planted.difference(planted.buffer(-.5).buffer(.55)).intersection(concrete.union(osm_walk).buffer(.6))).difference(concrete).difference(beds)
    osm_walk = unary_union(polys(osm_walk, .3)); paved = concrete.union(osm_walk)
    steps = unary_union([l.buffer(STAIR / 2 + .5) for i, t in osm.way_tags.items() if t.get("highway") == "steps" and (l := osm.line(i)) is not None and l.intersects(scene)] + [shape_of(m["steps"], m).buffer(.5) for m in marks if m["steps"]] + [unary_union([p for _, p, _ in decks]).buffer(.5)] + [Polygon(fr.world(*np.array(b, float).T)) for b in block["banks"]])   # and banks listed by hand: the map calls them sidewalk
    T = terrain(dem, road, paved, solid, steps, (X0, Z0, X1, Z1), scene); gh = lambda x, z: ground_height(T, X0, Z0, x, z)
    drives = []
    for c, g in sorted(((c, g) for c, g in state if c == "driveway" and g.area > 20 and g.intersects(ride)), key=lambda s: tuple(fr.local(s[1].centroid.coords[0]))):
        a0, v0, a1, v1 = MultiLineString([fr.local(np.asarray(g.exterior.coords))]).bounds
        if v1 > -75 and v0 < RIDE_SOUTH and a0 > -60:                                                             # the two beside Chapel Street, as measured for M2
            mouth = max((road.boundary.intersection(m) for m in (fr.rect(a0 + .3, 5, a1 - .3, v0 + .5), fr.rect(a0, v0 + .6, a1 + 1.5, v1 - .6)) if road.boundary.intersects(m)), key=lambda l: l.length)
            drives.append((f"driveway-{r3(a0):.0f}-{'south' if v0 > 0 else 'north'}", max(lines(shapely.line_merge(mouth)), key=lambda l: l.length))); continue
        for mouth in mouths(road.boundary.intersection(ride), g, solid):
            if any(mouth.distance(m) < 1 for _, m in drives): continue   # the same driveway can be mapped in two parts
            a, v = fr.local(mouth.interpolate(.5, normalized=True).coords[0])
            if any(np.hypot(a - p, v - q) < 6 for p, q in seen["kerbs_not_lowered"] + block["kerbs_not_lowered"]): continue      # the photo shows cars parked along a kerb there
            drives.append((f"driveway-{a:.0f}-{'south' if v > 0 else 'north'}-{abs(v):.0f}", mouth)); log("driveway", drives[-1][0], f"{mouth.length:.1f} m wide")
    ramps = make_ramps(road, drives)
    ramp_area = unary_union([r.area for r in ramps])
    raised = open_.difference(road)
    trees, pits = place_trees(osm, dem, surface, scene, ride, road, solid, built, paved, ramp_area, [fr.world(a, v) for a, v in seen["trees"] + block["trees"]])
    concrete, osm_walk = concrete.difference(pits), osm_walk.difference(pits)
    ground = {"state": [], "osm": []}
    def put(src, kind, g, plane=None):
        for p in polys(g): ground[src].append({"kind": kind, "rings": rings(p), "plane": [round(float(v), 7) for v in plane] if plane is not None else None})
    put("state", "asphalt", road.intersection(scene))
    flat = raised.difference(ramp_area).difference(unary_union([g for _, g, _ in decks]))
    decks = [(k, p, q) for k, g, top in decks for p, q in over_ground(T, X0, Z0, g, top)]
    for k, g, plane in decks: put("state", k, g, plane)
    put("state", "concrete", concrete.intersection(flat).difference(osm_walk))
    put("osm", "concrete", osm_walk.intersection(flat))
    put("state", "grass", flat.difference(concrete).difference(osm_walk))
    for r in ramps:
        for g, plane in r.pieces(): put("osm", "ramp", g.intersection(raised), plane)
    reach = ride.buffer(6); floor = []
    def lay(kind, g, plane=(0, 0, KERB)):
        for p in polys(g.intersection(reach)): floor.append({"kind": kind, "rings": rings(p), "plane": [round(float(v), 7) for v in plane]})
    lay("concrete", concrete.union(osm_walk).intersection(flat)); lay("grass", flat.difference(concrete).difference(osm_walk))
    for k, g, plane in decks: lay(k, g, plane)
    for r in ramps:
        for g, plane in r.pieces(): lay("ramp", g.intersection(raised), plane)

    # Mapped crossings, painted as stripes. The photos show stripes at all three junctions.
    def stripe(p, src): put(src, "paint", p if shapely.contains_properly(road, p) else p.intersection(road))
    inner = road.buffer(-.3); shapely.prepare(inner); shapely.prepare(road)
    def zebra(l, src):
        for l in lines(l.intersection(inner)):
            for d in np.arange(.5, l.length - .5, 1.2):
                p, q = (np.array(l.interpolate(d + k).coords[0]) for k in (-.05, .05)); e = (q - p) / np.hypot(*(q - p)); m = np.array([-e[1], e[0]])
                stripe(Polygon([p - e * .3 - m * 1.4, p + e * .3 - m * 1.4, p + e * .3 + m * 1.4, p - e * .3 + m * 1.4]), src)
    two_lines = unary_union([Point(fr.world(*p)).buffer(20) for p in block["two_line_crossings"]])
    for i, t in sorted(osm.way_tags.items()):
        l = osm.line(i)
        if t.get("footway") != "crossing" or l is None or not l.intersects(scene) or l.intersection(south).length > 5 or l.intersects(two_lines): continue   # those on College Street are two lines, traced with the road lines
        zebra(l, "osm")
    for _, _, l in seen_crossings(osm): zebra(l, "state")

    # Mapped stairs that lead up from the street. They stop the chair (decision 46). Those inside a building outline are left out.
    stairs = []
    for i, t in sorted(osm.way_tags.items()):
        l = osm.line(i)
        if t.get("highway") != "steps" or l is None or not ride.contains(l) or l.intersection(solid).length > .3 or any(m["steps"] and shape_of(m["steps"], m).intersects(l) for m in marks): continue
        c = np.asarray(l.coords); ends_ = [np.array(c[0]), np.array(c[-1])]; way = (ends_[1] - ends_[0]) / np.hypot(*(ends_[1] - ends_[0]))
        ys = [float(dem.sample(*(p + way * k)[:, None])[0]) for p, k in zip(ends_, (-.6, .6))]
        if ys[0] > ys[1]: ends_.reverse(); ys.reverse(); way = -way
        # The map draws a flight from the middle of the sidewalk. It starts where the ground starts to climb: steps must not block the way past
        far = np.arange(0, np.hypot(*(ends_[1] - ends_[0])) - 1, .1); climb = dem.sample(*(ends_[0] + np.multiply.outer(far, way)).T) - ys[0] > .15
        if climb.any(): log("stairs", i, f"start {far[climb.argmax()]:.1f} m further in than mapped"); ends_[0] = ends_[0] + way * far[climb.argmax()]
        if road.distance(Point(ends_[1])) < road.distance(Point(ends_[0])):      # a flight that goes down from the sidewalk ends where the ground starts to fall
            far = np.arange(0, np.hypot(*(ends_[1] - ends_[0])) - .8, .1); fall = ys[1] - dem.sample(*(ends_[1] - np.multiply.outer(far, way)).T) > .15
            if fall.any(): log("stairs", i, f"top {far[fall.argmax()]:.1f} m further in than mapped"); ends_[1] = ends_[1] - way * far[fall.argmax()]
        side = np.array([-way[1], way[0]]) * STAIR / 2
        stairs.append({"id": f"stairs-w{i}", "low": [r3(v) for v in ends_[0]], "high": [r3(v) for v in ends_[1]], "y0": r3(ys[0]), "y1": r3(ys[1]), "width": STAIR, "status": "mapped",
                       "outline": [[r3(v) for v in p] for p in (ends_[0] - side, ends_[0] + side, ends_[1] + side, ends_[1] - side)]})
        log("stairs", stairs[-1]["id"], f"rise {ys[1] - ys[0]:.2f} m")

    # Kerbs: the edge of the road, cut wherever a ramp changes it
    def K(x, z):
        p = Point(x, z)
        if road.contains(p): return 0.0
        for r in ramps:
            if r.area.contains(p):
                a, d = abs((np.array([x, z]) - r.p) @ r.t), (np.array([x, z]) - r.p) @ r.b
                return KERB * float(np.clip(max(d / r.D, (a - r.w) / r.F), 0, 1))
        return KERB
    cuts = unary_union([g.boundary for r in ramps for g, _ in r.pieces()])
    kerbs = []
    for l in lines(road.boundary.intersection(scene.buffer(-.1)).difference(solid.buffer(.01))):
        near = l.distance(cuts) < .01
        for part in (lines(shapely.node(shapely.GeometryCollection([l, cuts.intersection(l.buffer(.5))]))) if near else [l]):
            if near and l.distance(part.interpolate(.5, normalized=True)) > 1e-6: continue
            c = np.asarray(part.coords)
            for p, q in zip(c[:-1], c[1:]):
                n = float(np.hypot(*(q - p)))
                if n < .003: continue
                d = (q - p) / n; m = np.array([-d[1], d[0]]) * .004
                s = [K(*(p + d * n * f + m)) - K(*(p + d * n * f - m)) for f in (.25, .75)]
                step = (s[0] - (s[1] - s[0]) / 2, s[1] + (s[1] - s[0]) / 2)
                if max(map(abs, step)) >= .003: kerbs.append([r3(p[0]), r3(p[1]), r3(q[0]), r3(q[1]), r3(step[0]), r3(step[1])])

    # Buildings
    roofs = rasterize_roofs(buildings_3d(), surface)
    assert len(churches) == 3, "one of the three churches is missing from OpenStreetMap"
    hs = heights(pieces, roofs, surface, dem); osm_b = [(t, g) for _, t, g in osm.areas(lambda t: "building" in t)]; tree = STRtree([g for _, g in osm_b])
    buildings, church_out, used = [], [], {}
    for g, row in sorted(zip(pieces, hs), key=lambda s: (s[0].centroid.x, s[0].centroid.y)):
        g = polys(g.difference(open_road)); g = max(g, key=lambda p: p.area) if g else None
        if g is None or not scene.contains(g.centroid) or any(g.representative_point().within(c.buffer(1.5)) for c in churches.values()): continue
        e, n = local_to_sp(g.centroid.x, g.centroid.y); i = f"b-{float(e) * FT:.0f}-{float(n) * FT:.0f}"   # where it stands, in whole metres
        used[i] = used.get(i, 0) + 1; i += f"-{used[i]}" if used[i] > 1 else ""
        height, how, status = float(row[2]), "lidar surface", "mapped"
        if not height > 2.2: height, how = float(row[1]), "state 3D model"
        if not height > 2.2:
            lv = [t.get("building:levels") for k in tree.query(g.representative_point(), "within") for t in [osm_b[k][0]] if t.get("building:levels")]
            height, how, status = (float(lv[0]) * 3.2, "storeys x 3.2 m", "guessed") if lv else (USUAL, "typical height nearby", "guessed")
        edge = ground_at(dem, g); base = float(np.median(edge))
        low = r3(float(gh(*np.asarray(shapely.segmentize(g.exterior, .5).coords).T).min()) - .4); parts = [{"rings": rings(g), "y0": low, "y1": r3(base + height)}]
        for m in marks:   # part of this outline is a landmark, which is drawn by itself
            if m.get("takes", {}).get("from") == i: g_ = g; g = unary_union(polys(g.difference(own(m).rect(*m["takes"]["rect"])), .5)); parts = [{**parts[0], "rings": rings(p)} for p in polys(g, .5)]; row = heights([g], roofs, surface, dem)[0] if m["takes"].get("measure_again") else row; height = float(row[2]) if m["takes"].get("measure_again") else height; parts = [{**p, "y1": r3(base + height)} for p in parts]; log("cut out of", i, m["id"], round(g_.area - g.area), "m2, left", [round(p.area) for p in polys(g, .5)])
        if g.intersection(passage).area > .5:
            under = r3(float(gh(*np.asarray(passage.exterior.coords).T).max()) + KERB + over["underside_height_m"])
            parts = [{"rings": rings(p), "y0": low, "y1": under} for p in polys(g.difference(passage), .5)] + [{"rings": rings(g), "y0": under, "y1": r3(base + height), "below": True}]
        for b, clear in bridges:
            if g.intersection(b).area < .5: continue
            under = r3(float(gh(*np.asarray(b.exterior.coords).T).max()) + clear); parts = [{"rings": rings(p), "y0": low, "y1": under} for p in polys(g.difference(b), .5)] + [{"rings": rings(g), "y0": under, "y1": r3(base + height), "below": True}]
        buildings.append({"id": i, "height": r3(height), "height_from": how, "status": status, "outline": "state paved surfaces 2023", "parts": parts})
    for o in overrides("overhead"):   # a footbridge that the state's outlines leave out
        g = Polygon(o["outline_m"]); base = float(np.median(ground_at(dem, g))); buildings.append({"id": o["id"], "height": o["top_height_m"], "height_from": "lidar surface", "status": "mapped", "outline": "aerial photo 2023",
                          "parts": [{"rings": rings(polys(g)[0]), "y0": r3(base + o["underside_height_m"]), "y1": r3(base + o["top_height_m"]), "below": True}]})
    for n, c in churches.items():
        foot = max(polys(unary_union([p for p in pieces if p.representative_point().within(c.buffer(1.5))]).buffer(.3).buffer(-.3)), key=lambda p: p.area).simplify(.2)
        base = float(np.median(ground_at(dem, foot))); church_out.append({"id": f"church-{n.lower()}", "base": r3(base), "low": r3(gh(*np.asarray(shapely.segmentize(foot.exterior, .5).coords).T).min() - .4), **church(n, foot, surface, base, fr)})
        for m in marks:
            if m["id"] == church_out[-1]["id"] and m["outline"]: church_out[-1]["body"] = rings(shape_of(m["outline"], m))[0]
        log("church", n, {k: church_out[-1][k] for k in ("eave", "ridge", "top", "pinnacles")})

    # Benches, statues and lamps on Old Campus, where the map has them, but never in a path
    things = []; busy = unary_union([concrete, osm_walk, ramp_area]); busy = busy.difference(busy.intersection(campus).buffer(-2.2).buffer(1.2)); room = campus.intersection(ride).difference(unary_union([road, solid.buffer(.45), *[Point(t["x"], t["z"]).buffer(.8) for t in trees if campus.contains(Point(t["x"], t["z"]))]]))
    for n, t in sorted(osm.node_tags.items()):
        kind = "bench" if t.get("amenity") == "bench" else "statue" if t.get("artwork_type") == "statue" else "lamp" if t.get("highway") == "street_lamp" else None
        if not kind or n not in osm.nodes or not campus.contains(here := Point(osm.nodes[n])) or solid.contains(here): continue
        clear = {"bench": SEAT[1] / 2, "statue": PLINTH, "lamp": LAMP}[kind] + .15; to = shapely.shortest_line(here, room.difference((unary_union(paths) if kind == "statue" else busy).buffer(clear)).buffer(-.05)); q = np.array(to.coords[-1])
        if to.length > MOVE: log(f"  {kind} {n} left out: {to.length:.1f} m from any free ground"); continue
        d = q - np.array(shapely.shortest_line(Point(q), solid).coords[-1]); d = d if np.hypot(*d) < 3 else np.array(shapely.shortest_line(Point(q), busy).coords[-1]) - q; d = d / np.hypot(*d); room = room.difference(Point(q).buffer(1.0))
        things.append({"id": f"{kind}-n{n}", "kind": kind, "x": r3(q[0]), "z": r3(q[1]), "turn": r3(np.arctan2(d[0], -d[1])), "moved_m": r3(to.length)})
    log("on Old Campus:", [(t["id"].split("-")[0], t["moved_m"]) for t in things])

    # What stops the chair, besides kerbs
    near = ride.buffer(3); walls = []
    def seg(g, kind, top):
        for l in lines(g):
            c = np.asarray(l.coords)
            for p, q in zip(c[:-1], c[1:]):
                if np.hypot(*(q - p)) > .01: walls.append([r3(p[0]), r3(p[1]), r3(q[0]), r3(q[1]), r3(top(p, q)), kind])
    rise = lambda k: lambda p, q: float(max(gh(*p), gh(*q))) + KERB + k
    churchy = unary_union([Polygon(c["body"]) for c in church_out])
    seg(unary_union([solid.simplify(.05), churchy]).boundary.intersection(near), "wall", rise(4.4))
    fences = [(i, f) for i, t in sorted(osm.way_tags.items()) if t.get("barrier") == "fence" and osm.line(i) is not None for f in [osm.line(i).intersection(ride)] if f.length > 1]
    # A fence that a mapped path runs through must have an opening there. A fence that runs along a path stays.
    paved = concrete.union(osm_walk).buffer(.4)
    gaps = lambda f: unary_union([p.buffer(.01) for p in lines(f.intersection(paved)) if p.length < 6])
    fences = [(i, g) for i, f in fences if (g := f.difference(gaps(f))).length > .3]
    iron = {str(i): h for m in marks for i, h in m.get("iron_fences_m", {}).items()}   # drawn as the iron fences in the photographs, not as plain rails
    iron_out = [{"id": f"fence-w{i}", "high": iron[str(i)], "lines": [[[r3(v) for v in p] for p in l.coords] for l in lines(f)]} for i, f in fences if str(i) in iron]
    for i, f in fences: seg(f, "iron" if str(i) in iron else "fence", rise(iron.get(str(i), FENCE)))
    # Mapped walls beside a flight of steps, carried on to the buildings that they meet, so that there is no way round it
    for i in block.get("walls_by_steps", []):
        c = np.array(osm.line(i).coords); d = (c[-1] - c[0]) / np.hypot(*(c[-1] - c[0])) * 1.5
        seg(LineString([c[0] - d, *c[1:-1], c[-1] + d]).difference(unary_union([solid, *[Polygon(s["outline"]) for s in stairs]])), "fence", rise(FENCE))
    for t in things:
        if t["kind"] != "bench": continue
        f = np.array([np.sin(t["turn"]), -np.cos(t["turn"])]); s = np.array([-f[1], f[0]]); p = np.array([t["x"], t["z"]])
        seg(Polygon([p + s * a * SEAT[0] / 2 + f * b * SEAT[1] / 2 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]).boundary, "stairs", rise(.85))
    for s in stairs: seg(Polygon(s["outline"]).boundary, "stairs", lambda p, q, s=s: max(s["y1"], float(max(gh(*p), gh(*q))) + KERB + .3))
    # The front steps of the landmarks: in the drawings, and still there in the 2023 heights. They stop the chair, like the other mapped stairs
    mark_out = []
    for m in marks:
        wall = shape_of(m["outline"], m) if m["outline"] else None; same = next((c for c in church_out if c["id"] == m["id"]), None); base = same["base"] if same else m["base"]
        foot = [p for g in (wall or ("clears" in m and own(m).rect(*m["clears"])) or None, shape_of(m["steps"], m) if m["steps"] else None) if g is not None for p in np.asarray(shapely.segmentize(g.exterior, .5).coords)]
        mark_out.append({"id": m["id"], "name": m["name"], "base": base, "low": r3(min(float(gh(*np.array(foot).T).min()) - .4, same["low"] if same else m.get("foot", 99))), "at": [r3(v) for v in (same["tower"] if same else own(m).world(*m["middle"]))], "replaces": m["replaces"], **({"axis": [float(v) for v in own(m).u], "corner": [r3(v) for v in own(m).world(0, 0)]} if "street" in m else {}),
                         "outline": rings(wall)[0] if wall is not None else None, "steps": rings(shape_of(m["steps"], m))[0] if m["steps"] else None})
        if m["steps"]: seg(shape_of(m["steps"], m).boundary.difference(unary_union([solid, churchy]).buffer(.05)), "steps", lambda p, q, top=base + m["steps_high_m"]: top)
        if "rails" in m:   # low walls and stone railings along the sidewalk
            for l in m["rails"]["lines"]: seg(LineString(own(m).world(*np.array(l, float).T)).buffer(m["rails"]["thick_m"] / 2, cap_style="flat", join_style="mitre").boundary.difference(solid.buffer(.05)), "steps", lambda p, q, top=base + m["rails"]["high_m"]: top)
        for l in m.get("yard_walls", {}).get("lines", []): seg(LineString(own(m).world(*np.array(l, float).T)).buffer(m["yard_walls"]["thick_m"] / 2, cap_style="flat", join_style="mitre").boundary.difference(solid.buffer(.05)), "steps", rise(m["yard_walls"]["high_m"]))
        if "ride_ends" in m: seg(LineString(own(m).world(*np.array(m["ride_ends"], float).T)), "edge", rise(.35))   # an open arch that the ride does not go through
    seg(ride.boundary.difference(solid.buffer(-.2)).difference(unary_union([f.buffer(.6) for i, f in fences if str(i) in iron])), "edge", rise(.35))

    # Places to start from: name, position along and across, and which way to face (0 is along Chapel Street towards Church)
    starts = [(n, *fr.world(a, v), np.arctan2(fr.u[0], -fr.u[1]) + np.radians(turn)) for n, a, v, turn in (
        ("Chapel at College", 24.0, 9.6, 0), ("Chapel at Church", 256, -10.3, 180), ("Elm at Church", 252, -265.4, 180),
        ("Elm at College", 26, -265.3, 0), ("Middle of the Green", 130, -118.6, 0), ("College at George", 7.3, 262, -90), ("College at Congress", 7.3, 612, -90))]
    lines_ = streets(osm); face = lambda k, back=False: np.arctan2(*(lines_[k].u * [1, -1] * (-1 if back else 1)))
    starts += [("Cedar at Congress", *lines_["cedar"].world(14., 6.3), face("cedar")), ("York at South Frontage", *lines_["york"].world(23., -7.5), face("york")), ("Gilbert at Howard", *lines_["howard"].world(16., 12.), face("howard")), ("York at Chapel", *fr.world(-276.5, -24.), np.arctan2(fr.n[0], -fr.n[1]) + np.pi), ("Elm at York", *fr.world(-264., -268.), np.arctan2(fr.u[0], -fr.u[1]))]
    names_out = [{"name": s, "x": r3(p[0]), "z": r3(p[1])} for s, p in [*zip(CHAPEL, pts), *((f"{s}, at Elm Street", crossing_point(osm, "Elm Street", s)) for s in CHAPEL), *((f"College Street, at {s}", crossing_point(osm, "College Street", s)) for s in SOUTH), *((f"{b}, at {a}", crossing_point(osm, a, b)) for a, b in (*MEDICAL, *ANLYAN, *YORK))]]
    common = {"grid": [X0, Z0, CELL, T.shape[1], T.shape[0]], "tile": TILE}
    BUILD.mkdir(parents=True, exist_ok=True)
    def save(name, d): (BUILD / name).write_text(json.dumps(d, separators=(",", ":")) + "\n"); log(f"  {name} {(BUILD / name).stat().st_size / 1e6:.2f} MB")
    save("street-state.json", {"licence": "State of Connecticut GIS Office, 2023", **common, "terrain": [int(round(v * 1000)) for v in T.ravel()], "ground": ground["state"], "buildings": buildings, "churches": church_out, "landmarks": mark_out, "corner": [r3(v) for v in fr.world(0, 0)],
                               "trees": [t for t in trees if t["from"] != "osm"], "walls": [[*w[:5], "stairs" if w[5] == "steps" else w[5]] for w in walls if w[5] in ("wall", "edge", "steps")], "starts": [{"name": n, "x": r3(x), "z": r3(z), "heading": r3(h)} for n, x, z, h in starts], "axis": [float(v) for v in fr.u], "ride": rings(ride)[0], "ride_holes": rings(ride)[1:]})
    save("street-osm.json", {"licence": "ODbL, OpenStreetMap contributors", "ground": ground["osm"], "floor": floor, "kerbs": kerbs, "walls": [w for w in walls if w[5] in ("fence", "stairs", "iron")], "stairs": stairs, "things": things, "iron": iron_out, "trees": [t for t in trees if t["from"] == "osm"], "junctions": names_out,
                             "ramps": [{"ids": r.ids, "x": r3(r.p[0]), "z": r3(r.p[1]), "in": [r3(v) for v in r.b], "width": r3(2 * r.w), "depth": r.D} for r in ramps]})
    with open(ROOT / "data/barriers/street-osm.csv", "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow("id,lat,lon,type,height_m,source,date,photo,status,note".split(","))
        for i, l in fences: c = l.interpolate(.5, normalized=True); w.writerow([f"fence-w{i}", *to_wgs84(c.x, c.y), "fence", "", "OpenStreetMap", "2026-12-25", "", "mapped", f"{l.length:.0f} m; drawn {iron.get(str(i), FENCE)} m high, which is guessed"])
        for t in things: w.writerow([t["id"], *to_wgs84(t["x"], t["z"]), t["kind"], "", "OpenStreetMap", "2026-12-26", "", "mapped", f"size guessed; moved {t['moved_m']:.1f} m off the path" if t["moved_m"] > .05 else "size guessed"])
        for s in stairs: w.writerow([s["id"], *to_wgs84(*np.mean([s["low"], s["high"]], 0)), "stairs", round(s["y1"] - s["y0"], 2), "OpenStreetMap; height from lidar 2023", "2026-12-25", "", "mapped", f"drawn {STAIR} m wide, which is guessed"])
    with open(ROOT / "data/barriers/street-state.csv", "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n"); w.writerow("id,lat,lon,type,height_m,source,date,photo,status,note".split(","))
        for n, l in drives: c = l.interpolate(.5, normalized=True); w.writerow([n, *to_wgs84(c.x, c.y), "lowered kerb", "", "driveway in state paved surfaces", "2023", "", "guessed", "the driveway is mapped; that its kerb is lowered is assumed"])

    # Report
    qx, qz = points_in(concrete.intersection(ride).difference(solid).buffer(-.5), 1.5); err = gh(qx, qz) + KERB - dem.sample(qx, qz)
    rx, rz = points_in(road.intersection(ride), 1.5); er = gh(rx, rz) - dem.sample(rx, rz)
    from collections import Counter
    log(f"tiles {X0}..{X1} x {Z0}..{Z1}; buildings {len(buildings)}, heights {dict(Counter(b['height_from'] for b in buildings))}; trees {dict(Counter((t['from'], t['height_status']) for t in trees))}")
    log(f"ramps {len(ramps)} for {sum(len(r.ids) for r in ramps)} records; kerb pieces {len(kerbs)}; walls {dict(Counter(w[5] for w in walls))}; ground {dict(Counter(g['kind'] for s in ground.values() for g in s))}")
    log("ground minus lidar, middle 90%: sidewalks", np.percentile(err, [5, 50, 95]).round(3).tolist(), "road", np.percentile(er, [5, 50, 95]).round(3).tolist())


if __name__ == "__main__":
    main()
