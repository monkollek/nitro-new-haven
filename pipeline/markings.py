"""Step 8: road markings. Writes data/build/markings-state.json, markings-city.json and markings-osm.json.

Centre lines, lanes, stop lines and arrows are traced from the state's 2023 aerial photo (data/overrides/road-lines.json).
Parking spaces: OpenStreetMap's where it has them, else one for every meter record of the city. The meter stands at the
front of its space where there is room, and the space reaches back to the meter behind it, or 6.7 m if that is far away. The city gives
points, not outlines, so the lengths are guessed. Paint never changes where the chair can go.
"""
import json

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

from common import BUILD, ROOT, log
from coverage import CHAPEL, crossing_point, traced_blocks
from fixtures import records
from layers import load_osm
from street import Frame, polys, rings, streets

WIDE, STOP, CROSS = .12, .45, .3                      # line widths, metres
DASH = {"dashed": (2.7, 4.3), "short dashes": (1.1, 1.3)}   # paint and gap, as on Chapel Street in the photo
SPACE, SHORT, LONG = 6.7, 4.9, 9.5         # a space on its own, the shortest we draw, and the longest one that reaches to the next meter
DEEP = 2.4                                 # from the kerb to the marks: 2.4 to 2.5 m on Chapel Street in the photo
STEP = 5.5                                 # meters recorded closer together than this are spread a little
GO = {"+a": (1, 0), "-a": (-1, 0), "+v": (0, 1), "-v": (0, -1)}
unit = lambda v: np.asarray(v, float) / np.hypot(*v)

# Each kerb with meters: its name, which way traffic passes it, which way the kerb lies, and the box its meters are in (a0, a1, v0, v1)
KERBS = [("Chapel south", "+a", "+v", (0, 290, 3, 12)), ("Chapel north", "-a", "-v", (0, 290, -12, -3)),
         ("Elm south", "+a", "+v", (-40, 310, -271, -262)), ("Elm north", "+a", "-v", (-40, 310, -288, -279)),
         ("College west", "+v", "-a", (-12, -2, -262, -14)), ("College east", "-v", "+a", (2, 10, -262, -14)),
         ("Church west", "-v", "-a", (262, 274, -262, -12)), ("Church east", "-v", "+a", (279, 290, -262, -12)),
         ("College west, south of Chapel", "+v", "-a", (-16, 0, 12, 40)), ("College east, south of Chapel", "+v", "+a", (0, 10, 12, 40)),
         ("Temple west, south of Chapel", "+v", "-a", (148, 160, 12, 40)), ("Temple east, south of Chapel", "+v", "+a", (160, 172, 12, 40)),
         ("Church east, south of Chapel", "-v", "+a", (279, 292, 6, 40)),
         ("College west, Chapel to Crown", "+v", "-a", (-16, 0, 40, 152)), ("College east, Chapel to Crown", "+v", "+a", (0, 10, 40, 152)),
         ("College west, Crown to George", "+v", "-a", (-16, -4, 172, 274)), ("College east, Crown to George", "+v", "+a", (0, 10, 172, 274)),
         ("College west, Frontage to Congress", "+v", "-a", (-16, -5, 486, 640)), ("College east, Frontage to Congress", "+v", "+a", (0, 10, 486, 622)),
         ("Crown south, west of College", "-a", "+v", (-46, -12, 161, 172)), ("Crown south, east of College", "-a", "+v", (12, 46, 161, 172)),
         ("George south, west of College", "+a", "+v", (-46, -14, 282, 294)),
         ("Cedar north-east, Congress to York", "+a", "+v", (8, 222, 1, 8)), ("Cedar south-west, past Congress", "-a", "-v", (-46, -10, -8, -1)), ("Cedar north-east, past Congress", "-a", "+v", (-46, -10, 1, 8)),
         ("Congress south, College to Liberty", "-a", "-v", (-2, 43, -11, -3)), ("Congress south, Liberty to Cedar", "-a", "-v", (52, 82, -11, -3)), ("Congress south, past Cedar", "-a", "-v", (99, 137, -11, -3)),
         ("Cedar south-west, to Gilbert", "+a", "+v", (46, 52, 1, 8)), ("Cedar north-east, past Gilbert", "+a", "-v", (50, 100, -9, -1)), ("Cedar south-west, past Gilbert", "+a", "+v", (57, 100, 1, 8)),
         ("Gilbert north-west", "+a", "+v", (8, 116, 1, 6)), ("Howard north-east, Gilbert to Congress", "+a", "+v", (15, 108, 5, 13)), ("Howard south-west, Gilbert to Congress", "-a", "-v", (40, 108, -12, -3)),
         ("Congress south-east, on to Howard", "-a", "-v", (46, 145, -12, -3)), ("Congress north-west, past Howard", "+a", "+v", (165, 205, 3, 10)), ("Congress south-east, past Howard", "-a", "-v", (165, 205, -10, -3)),
         ("York west, Chapel to Elm", "-v", "-a", (-292, -285, -258, 0)), ("York east, Chapel to Elm", "-v", "+a", (-283, -275, -245, -4)), ("York west, Crown to Chapel", "-v", "-a", (-290, -284, 18, 158)), ("York east, Crown to Chapel", "-v", "+a", (-280, -274, 40, 154)),
         ("York west, George to Crown", "-v", "-a", (-289, -282, 180, 272)), ("York west, north of Elm", "-v", "-a", (-292, -285, -322, -292)), ("York east, north of Elm", "-v", "+a", (-283, -275, -322, -288)), ("Elm north, York to College", "+a", "-v", (-276, -41, -288, -279)),
         ("Crown south, east of York", "-a", "+v", (-272, -238, 163, 172)), ("Crown south, west of York", "-a", "+v", (-326, -290, 165, 174)), ("George south, east of York", "+a", "+v", (-266, -238, 283, 293)), ("George south, west of York", "+a", "+v", (-326, -290, 284, 293)),
         ("Chapel south, east of York", "+a", "+v", (-268, -238, 4, 14)), ("Chapel south, west of York", "+a", "-v", (8, 45, -10, 0)), ("Chapel north, west of York", "+a", "+v", (8, 45, 0, 8)), ("High east, south of Elm", "-v", "+a", (-162, -154, -264, -252))]
ALONE = [("Chapel south, west of College", "+a", "+v", (-36, -28, 3, 12)), ("Church west, north of Elm", "-v", "-a", (262, 274, -296, -284))]      # short side pieces where only a reserved space is painted
FIRST = {278, 2876, 2877, 2662, 2860, 2372}                  # reserved spaces that only find room if they go before their ordinary neighbours
SOUTHERN, SECOND, THIRD = {k[0] for k in KERBS[13:22]}, {k[0] for k in KERBS[28:37]}, {k[0] for k in KERBS[37:]}      # south of Chapel Street, round the block of the Anlyan Center, and on York and Elm Streets
BLOCK = {k[0]: k[0].split()[0].lower() for k in KERBS[22:28]} | {n: {"Cedar": "cedar-south", "Congress": "congress-west"}.get(n.split()[0], n.split()[0].lower()) for n in SECOND} | {"Chapel south, west of York": "chapel-west", "Chapel north, west of York": "chapel-west"}      # those measured along a street that runs at an angle


def bar(p, q, wide, cap=0):
    """A painted line from p to q."""
    p, q = np.asarray(p, float), np.asarray(q, float); e = unit(q - p); m = np.array([-e[1], e[0]]) * wide / 2; p, q = p - e * cap, q + e * cap
    return Polygon([p - m, q - m, q + m, p + m])


def arrow(at, go, to):
    """A lane arrow 2.9 m long, our own plain shape. `at` is its middle."""
    f = np.array(GO[go] if isinstance(go, str) else go, float); r = np.array([-f[1], f[0]]); put = lambda pts: Polygon([np.asarray(at) + r * x + f * (y - 1.45) for x, y in pts]); parts = [put([(-.08, 0), (.08, 0), (.08, 1.66), (-.08, 1.66)])]
    if "through" in to: parts += [put([(-.08, 1.6), (.08, 1.6), (.08, 2), (-.08, 2)]), put([(-.42, 1.95), (.42, 1.95), (0, 2.9)])]
    for name, s in (("right", 1), ("left", -1)):
        if name in to: parts += [put([(0, 1.5), (s * .5, 1.5), (s * .5, 1.66), (0, 1.66)]), put([(s * .45, 1.16), (s * .45, 2), (s * 1.15, 1.58)])]
    return unary_union([p.buffer(0) for p in parts])


def wheelchair(at, go):
    """A wheelchair 1.6 m long, our own plain drawing of the usual sign. It reads the right way up for a driver pulling in."""
    f = np.array(go, float); r = np.array([-f[1], f[0]]); turn = np.radians(np.arange(110, 351, 12)); mid = np.array([-.12, -.27])
    parts = [Point(-.21, .68).buffer(.13, quad_segs=4), bar((-.21, .5), (-.15, 0), .17), bar((-.2, .27), (.24, .27), .11), bar((-.23, 0), (.36, 0), .17), bar((.3, .04), (.52, -.5), .16), bar((.48, -.5), (.72, -.43), .13),
             LineString(mid + .42 * np.column_stack([np.cos(turn), np.sin(turn)])).buffer(.06, cap_style="flat", quad_segs=2)]
    return shapely.transform(unary_union(parts), lambda q: np.asarray(at) + q[:, :1] * r + q[:, 1:] * f)


def spread(s):
    """Meter positions in order, moved as little as possible so that none are closer than STEP."""
    s = np.asarray(s, float); y = s - np.arange(len(s)) * STEP; blocks = []
    for v in y:                              # least squares with the order kept: neighbours that are too close share the change
        blocks.append([v, 1])
        while len(blocks) > 1 and blocks[-2][0] > blocks[-1][0]: b = blocks.pop(); a = blocks.pop(); blocks.append([(a[0] * a[1] + b[0] * b[1]) / (a[1] + b[1]), a[1] + b[1]])
    return np.concatenate([[v] * n for v, n in blocks]) + np.arange(len(s)) * STEP


def main():
    osm = load_osm(); state, built, *fixed = (json.loads((BUILD / f"{n}.json").read_text()) for n in ("street-state", "street-osm", "fixtures-city", "fixtures-osm"))
    fr = Frame([crossing_point(osm, "Chapel Street", s) for s in CHAPEL]); ride = Polygon(state["ride"])
    local = lambda g: shapely.transform(g, fr.local); world = lambda g: shapely.transform(g, lambda q: fr.world(q[:, 0], q[:, 1]))
    road = local(unary_union([Polygon(g["rings"][0], g["rings"][1:]) for g in state["ground"] if g["kind"] == "asphalt"]).buffer(.01))
    along = streets(osm); of = lambda name: along[BLOCK.get(name, "")]      # the line each kerb is measured along
    roads = {k: road if not k else shapely.transform(world(road), f.local) for k, f in along.items()}
    walks = local(unary_union([osm.line(i).intersection(ride) for i, t in osm.way_tags.items() if t.get("footway") == "crossing" and osm.line(i) is not None]))
    out = {"state": [], "city": [], "osm": []}
    def put(src, colour, what, status, g):
        for p in polys(world(g.intersection(road)), .01): out[src].append({"kind": colour, "what": what, "status": status, "rings": rings(p)})

    # ---- Lines and arrows
    traced = json.loads((ROOT / "data/overrides/road-lines.json").read_text()); clear = walks.buffer(1.9)
    more = json.loads((ROOT / "data/overrides/college-street.json").read_text()); south = {id(l) for l in more["lines"]}      # College Street, south of Chapel
    block = traced_blocks(); striped = walks.difference(unary_union([Point(p).buffer(20) for p in block["two_line_crossings"]])).buffer(1.5)      # the two blocks of the medical school, and York and Elm Streets
    for l in traced["lines"] + more["lines"] + block["lines"]:
        p, q = np.array(l["from"], float), np.array(l["to"], float); e = unit(q - p); n = np.array([-e[1], e[0]]); long = np.hypot(*(q - p)); look = l["look"]
        if look == "stop": g = bar(p, q, STOP)
        elif look == "double yellow": g = unary_union([bar(p + n * s, q + n * s, WIDE) for s in (-WIDE, WIDE)])
        elif look in ("solid", "solid yellow"): g = bar(p, q, WIDE)
        elif look == "crossing": g = bar(p, q, CROSS)
        else: on, off = DASH[look]; g = unary_union([bar(p + e * d, p + e * min(d + on, long), WIDE) for d in np.arange(0, long - .3, on + off)])
        put("state", "yellow" if "yellow" in look else "paint", l["id"], l["status"], g if id(l) in south and l["status"] == "traced" else g.difference(striped if l in block["lines"] else clear))
    for b in more["green"]:                   # bicycle lanes. Plain green, without the signs painted on them
        a0, v0, a1, v1 = b["box"]; on, pitch = b.get("every", (v1 - v0, v1 - v0)); wide = b["id"] == "frontage-crossing-bike"      # that one runs beside a crossing, so its blocks follow each other across the road
        strips = [shapely.box(s, v0, min(s + on, a1), v1) for s in np.arange(a0, a1, pitch)] if wide else [shapely.box(a0, s, a1, min(s + on, v1)) for s in np.arange(v0, v1, pitch)]
        for g in strips: put("state", "green", b["id"], b["status"], g)
    for a in traced["arrows"] + more["arrows"] + block["arrows"]: put("state", "paint", "arrow", a["status"], arrow(a["at"], a["go"], a["to"]))

    # ---- Parking spaces
    meters, _ = records(fr); placed = {s["id"]: np.array((s["x"], s["z"])) for s in fixed[0]["solid"]}
    where = [(a["objectid"], placed.get(f"meter-{a['objectid']}", p)) for a, p in meters if ride.contains(Point(p))]
    keep = unary_union([walks.buffer(3.2), local(unary_union([Polygon(g["rings"][0]) for g in built["ground"] if g["kind"] == "ramp"])).buffer(1),
                        *[Point(fr.local((s["x"], s["z"]))).buffer(2.4) for s in fixed[1]["solid"] if s["kind"] == "hydrant"],
                        *[bar(l["from"], l["to"], 2, 3) for l in traced["lines"] + more["lines"] + block["lines"] if l["look"] == "stop"], *[bar(l["from"], l["to"], .3, 0).buffer(3) for l in more["lines"] + block["lines"] if l["look"] == "crossing" and "box" not in l["id"]],
                        *[LineString(c["line"]).buffer(4.5) for c in more["crossings"]]])   # never at a crossing, a ramp, a hydrant or a stop line
    keeps = {k: keep if not k else shapely.transform(world(keep), f.local) for k, f in along.items()}
    mapped = [local(g) for _, t, g in osm.areas(lambda t: t.get("amenity") == "parking_space")]
    mapped = [g.bounds for g in mapped if any(b[0] < g.centroid.x < b[1] and b[2] < g.centroid.y < b[3] for *_, b in KERBS[:22])]
    spaces, used, reserved = [], set(), {a["objectid"] for a, _ in meters if (a["meterspec"] or "").startswith("HC")}
    def kerb(way, side, s, inside, road):          # where the kerb is, straight across from a place inside the road
        k = 0 if way[1] == "a" else 1; o = np.array(GO[side], float); p = np.zeros(2); p[k] = s; p[1 - k] = inside
        hit = LineString([p, p + o * 9]).intersection(road); hit = min(getattr(hit, "geoms", [hit]), key=lambda g: g.distance(Point(p)))
        return p, o, hit.length
    def space(name, way, side, lo, hi, inside, src, status, meter=None):
        road = roads[BLOCK.get(name, "")]; k = 0 if way[1] == "a" else 1; marks = []
        for s in (lo, hi):
            p, o, far = kerb(way, side, s, inside, road); edge = p + o * far; deep = 3.5 if name == "Elm south" else DEEP
            marks.append((edge - o * .12, edge - o * deep))
        spaces.append({"kerb": name, "from": round(float(lo), 2), "to": round(float(hi), 2), "source": src, "status": status, **({"meter": meter} if meter else {})})
        return marks
    for name, way, side, (a0, a1, v0, v1) in KERBS + ALONE:
        k = 0 if way[1] == "a" else 1; go = GO[way][k]; box = (a0, v0, a1, v1); inside = {"+": box[1 - k], "-": box[3 - k]}[side[0]]; marks = []
        surface, keep = roads[BLOCK.get(name, "")], keeps[BLOCK.get(name, "")]; here = [(i, of(name).local(p)) for i, p in where]
        for b in mapped if name not in BLOCK else ():
            if a0 < (b[0] + b[2]) / 2 < a1 and v0 < (b[1] + b[3]) / 2 < v1: marks += space(name, way, side, b[k], b[k + 2], inside, "OpenStreetMap", "mapped")
        taken = [(s["from"], s["to"]) for s in spaces if s["kerb"] == name]; n = len(marks)
        mine = sorted((float(p[k] * go), i) for i, p in here if a0 < p[0] < a1 and v0 < p[1] < v1); used |= {i for _, i in mine}
        if not mine: continue
        front = spread([s for s, _ in mine])
        def longest(lo, hi):                  # the longest part of a stretch of kerb that is clear
            runs = [[]]
            for s in np.arange(lo, hi + .01, .2):
                p, o, far = kerb(way, side, s * go, inside, surface)
                if keep.contains(Point(p + o * (far - .3))) or any(lo - .1 < s * go < hi + .1 for lo, hi in taken): runs.append([])
                else: runs[-1].append(s)
            best = max(runs, key=len); return (best[0], best[-1]) if best and best[-1] - best[0] >= SHORT - .05 else None
        late, blue = [], []
        def beside(s):                        # something is in the way behind the meter, so try the kerb on both sides of it
            nonlocal taken
            taken = [(q["from"], q["to"]) for q in spaces if q["kerb"] == name]; got = longest(s - SPACE, s + SPACE)
            if not got: return None
            lo, hi = got; lo = max(lo, min(s - .4, hi - SPACE)); return lo, min(hi, lo + SPACE)
        for j, (_, i) in enumerate(mine):
            back = front[j - 1] if j and front[j] - front[j - 1] <= LONG else front[j] - SPACE; got = longest(back, front[j]) or (beside(front[j]) if i in FIRST else None)
            if got and i in reserved: blue.append(sorted((got[0] * go, got[1] * go)))
            if got: marks += space(name, way, side, *sorted((got[0] * go, got[1] * go)), inside, "City of New Haven", "guessed", i)
            else: late.append((front[j], i))
            if i in FIRST: taken = [(q["from"], q["to"]) for q in spaces if q["kerb"] == name]
        for s, i in late:
            got = beside(s)
            if not got: log(f"  no room for the space of meter {i} on {name}, {s * go:.0f}"); continue
            lo, hi = got
            if i in reserved: blue.append(sorted((lo * go, hi * go)))
            marks += space(name, way, side, *sorted((lo * go, hi * go)), inside, "City of New Haven", "guessed", i)
        there = lambda g: g if name not in BLOCK else shapely.transform(g, lambda q: fr.local(of(name).world(q[:, 0], q[:, 1])))
        for lo, hi in blue:                   # blue ground with a white wheelchair, at the owner's word (decision 228)
            out_ = np.array(GO[side], float); ends = [p + out_ * far for p, _, far in (kerb(way, side, s, inside, surface) for s in np.linspace(lo, hi, 5))]
            put("city", "blue", "reserved space", "guessed", there(Polygon([p - out_ * .12 for p in ends] + [p - out_ * DEEP for p in ends[::-1]])))
            put("city", "paint", "wheelchair", "guessed", there(wheelchair(ends[2] - out_ * (DEEP + .12) / 2, GO[way])))
        for src, ms in (("osm", marks[:n]), ("city", marks[n:])):
            done = []
            for a, b in ms:                   # neighbours share a mark
                if any(np.hypot(*(b - d)) < .5 for d in done): continue
                done.append(b); e = np.zeros(2); e[k] = .45
                put(src, "paint", "space", "mapped" if src == "osm" else "guessed", there(bar(a, b, .1).union(bar(b - e, b + e, .1))))
    left = [i for i, _ in where if i not in used]; log("  meters with no kerb in the list:", [(i, fr.local(p).round()) for (a, p) in meters for i in [a["objectid"]] if i in left])
    from collections import Counter
    log("  spaces", dict(Counter((s["kerb"], s["source"]) for s in spaces))); long = [s["to"] - s["from"] for s in spaces]; log(f"  {len(spaces)} spaces, {min(long):.1f} to {max(long):.1f} m long, middle one {np.median(long):.1f}")
    for n, licence in (("state", "No restrictions, Connecticut 2023 aerial photos"), ("city", "City of New Haven, approved for public use, not a survey"), ("osm", "ODbL, OpenStreetMap contributors")):
        mine = [s for s in spaces if s["source"] == {"city": "City of New Haven", "osm": "OpenStreetMap"}.get(n)]
        (BUILD / f"markings-{n}.json").write_text(json.dumps({"licence": licence, "paint": out[n], "spaces": mine}, separators=(",", ":")) + "\n"); log(f"  {n}: {len(out[n])} painted shapes")


if __name__ == "__main__":
    main()
