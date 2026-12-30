"""Read an OpenStreetMap extract into simple Python objects."""
import xml.etree.ElementTree as ET

from shapely.geometry import LineString, Polygon
from shapely.ops import polygonize, unary_union

import numpy as np

from common import wgs84_to_local


class Osm:
    def __init__(self, *paths, corrected=True):
        self.nodes, self.node_tags, self.ways, self.way_tags, self.rels = {}, {}, {}, {}, []
        for p in paths: self._read(p, corrected)

    def _read(self, path, corrected):
        """Add one extract. What an earlier extract already holds is kept, so a later one can never change a finished street."""
        root = ET.parse(path).getroot(); known = {r[0] for r in self.rels}
        ids, lon, lat = [], [], []
        for n in root.iter("node"):
            if int(n.get("id")) in self.nodes: continue
            ids.append(int(n.get("id"))); lon.append(float(n.get("lon"))); lat.append(float(n.get("lat")))
            tags = {t.get("k"): t.get("v") for t in n.iter("tag")}
            if tags:
                self.node_tags[ids[-1]] = tags
        x, z = wgs84_to_local(lon, lat, corrected)
        self.nodes.update(zip(ids, zip(x.tolist(), z.tolist())))
        for w in root.iter("way"):
            i = int(w.get("id"))
            if i in self.ways: continue
            self.ways[i] = [int(r.get("ref")) for r in w.iter("nd") if int(r.get("ref")) in self.nodes]
            self.way_tags[i] = {t.get("k"): t.get("v") for t in w.iter("tag")}
        for r in root.iter("relation"):
            if int(r.get("id")) in known: continue
            tags = {t.get("k"): t.get("v") for t in r.iter("tag")}
            self.rels.append((int(r.get("id")), tags,
                              [(m.get("type"), int(m.get("ref")), m.get("role")) for m in r.iter("member")]))

    def line(self, way):
        pts = [self.nodes[n] for n in self.ways[way]]
        return LineString(pts) if len(pts) > 1 else None

    def areas(self, keep):
        """Closed ways and multipolygons whose tags pass keep(tags): [(id, tags, polygon)]."""
        out, used = [], set()
        for rid, tags, members in self.rels:
            if tags.get("type") == "multipolygon" and keep(tags):
                rings = {}
                for role in ("outer", "inner"):
                    lines = [self.line(ref) for t, ref, ro in members
                             if t == "way" and (ro or "outer") == role and ref in self.ways]
                    rings[role] = list(polygonize(unary_union([l for l in lines if l]))) if any(lines) else []
                if rings["outer"]:
                    g = unary_union(rings["outer"]).difference(unary_union(rings["inner"]))
                    out.append((f"r{rid}", tags, g))
                    used |= {ref for t, ref, ro in members if ro != "inner"}
        for i, tags in self.way_tags.items():
            n = self.ways[i]
            if keep(tags) and i not in used and len(n) > 3 and n[0] == n[-1]:
                p = Polygon([self.nodes[k] for k in n])
                out.append((f"w{i}", tags, p if p.is_valid else p.buffer(0)))
        return out


def dist(a, b):
    return float(np.hypot(a[0] - b[0], a[1] - b[1]))
