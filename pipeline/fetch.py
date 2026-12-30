"""Step 1: find the study area and download every layer for it.

Usage: python pipeline/fetch.py            (uses cached files when present)
       python pipeline/fetch.py --refresh-osm
       python pipeline/fetch.py --aerial     (also the aerial photos, 190 MB)

Everything is clipped to the study area. Nothing statewide is downloaded.
"""
import json
import math
import sys

from shapely.geometry import MultiLineString, MultiPoint, Polygon, mapping
from shapely.ops import unary_union

from common import (FT, RAW, SEED_LAT, SEED_LON, STATE_PLANE, STUDY_AREA, fetch, local_to_sp, log,
                    sp_to_lonlat, study_area)
from osm import Osm

SEARCH_LAT, SEARCH_LON = 0.0078, 0.0100  # half-size of the first search window, in degrees
EDGE_M = 40                              # study area reaches this far past the outer street centre lines
MARGIN_M = 60                            # extra margin for downloads

ARCGIS = "https://services3.arcgis.com/3FL1kr7L4LvwA2Kb/arcgis/rest/services"
RASTER = "https://cteco.uconn.edu/ctraster/rest/services"
SCENE = "https://tiles.arcgis.com/tiles/3FL1kr7L4LvwA2Kb/arcgis/rest/services/CT_3D_Buildings/SceneServer/layers/0"

BOUNDARY = ["George Street", "State Street", "Grove Street", "York Street"]


def fetch_osm(refresh):
    w, s, e, n = SEED_LON - SEARCH_LON, SEED_LAT - SEARCH_LAT, SEED_LON + SEARCH_LON, SEED_LAT + SEARCH_LAT
    return fetch(f"https://api.openstreetmap.org/api/0.6/map?bbox={w:.4f},{s:.4f},{e:.4f},{n:.4f}",
                 "osm/new-haven.osm", layer="OpenStreetMap extract", refresh=refresh)


def find_study_area(path):
    """Corners of the Nine Squares, from where the four boundary streets meet."""
    osm = Osm(path)
    streets = {}
    for name in BOUNDARY:
        lines = [osm.line(i) for i, t in osm.way_tags.items() if t.get("name") == name and "highway" in t]
        if not lines:
            raise SystemExit(f"{name} was not found in OpenStreetMap")
        streets[name] = unary_union(lines)
    corners = []
    for a, b in zip(BOUNDARY, BOUNDARY[1:] + BOUNDARY[:1]):
        hit = streets[a].intersection(streets[b])
        if hit.is_empty:
            raise SystemExit(f"{a} and {b} do not meet in OpenStreetMap")
        # Divided roads meet more than once: use the middle of the crossings.
        c = hit.centroid
        corners.append((c.x, c.y))
        log(f"  {a} x {b}: x={c.x:.1f} z={c.y:.1f}")
    core = Polygon(corners)
    area = core.buffer(EDGE_M, join_style="mitre")
    x0, z0, x1, z1 = area.buffer(MARGIN_M).bounds
    e0, n0 = local_to_sp(x0, z1)
    e1, n1 = local_to_sp(x1, z0)
    # Whole multiples of 4 ft line up with every state raster grid.
    sp = [math.floor(e0 / 4) * 4, math.floor(n0 / 4) * 4, math.ceil(e1 / 4) * 4, math.ceil(n1 / 4) * 4]
    data = {
        "note": "Derived from OpenStreetMap street intersections by pipeline/fetch.py. ODbL.",
        "corners_local_m": {f"{a} / {b}": [round(v, 2) for v in c]
                            for a, b, c in zip(BOUNDARY, BOUNDARY[1:] + BOUNDARY[:1], corners)},
        "core_local_m": mapping(core)["coordinates"][0],
        "area_local_m": mapping(area)["coordinates"][0],
        "area_hectares": round(area.area / 1e4, 1),
        "download_bbox_state_plane_ft": sp,
    }
    STUDY_AREA.write_text(json.dumps(data, indent=1) + "\n")
    log(f"  study area {data['area_hectares']} ha, download box {sp[2]-sp[0]} x {sp[3]-sp[1]} ft")
    return data


def fetch_vector(service, dest, layer):
    """Page through an ArcGIS feature layer, clipped, in its native State Plane feet where offered."""
    bbox = study_area()["download_bbox_state_plane_ft"]
    page, offset = 0, 0
    while True:
        p = fetch(f"{ARCGIS}/{service}/query", f"{dest}-{page}.json", layer=layer, params={
            "where": "1=1", "geometry": ",".join(map(str, bbox)), "geometryType": "esriGeometryEnvelope",
            "inSR": STATE_PLANE, "outSR": STATE_PLANE, "spatialRel": "esriSpatialRelIntersects",
            "outFields": "*", "returnGeometry": "true", "orderByFields": "OBJECTID",
            "resultOffset": offset, "f": "json"})
        d = json.loads(p.read_text())
        offset += len(d["features"])
        if not d.get("exceededTransferLimit"):
            log(f"  {layer}: {offset} features")
            return
        page += 1


def fetch_raster(service, dest, cell_ft, layer, bands=None, compression="LZ77", max_px=3000):
    bbox = study_area()["download_bbox_state_plane_ft"]
    step = max_px * cell_ft
    j, n = 0, bbox[1]
    while n < bbox[3]:
        i, e = 0, bbox[0]
        while e < bbox[2]:
            e1, n1 = min(e + step, bbox[2]), min(n + step, bbox[3])
            params = {"bbox": f"{e},{n},{e1},{n1}", "bboxSR": STATE_PLANE, "imageSR": STATE_PLANE,
                      "size": f"{round((e1-e)/cell_ft)},{round((n1-n)/cell_ft)}", "format": "tiff",
                      "interpolation": "RSP_NearestNeighbor" if bands is None else "RSP_BilinearInterpolation",
                      "compression": compression, "f": "image"}
            params["pixelType"] = "F32" if bands is None else "U8"
            if bands:
                params["bandIds"] = bands
            fetch(f"{RASTER}/{service}/ImageServer/exportImage", f"{dest}-{i}-{j}.tif", params=params, layer=layer)
            i, e = i + 1, e1
        j, n = j + 1, n1


def fetch_buildings_3d():
    """Walk the state's 3D scene service and keep only leaf nodes that touch the area."""
    from pyproj import Transformer
    bbox = study_area()["download_bbox_state_plane_ft"]
    merc = Transformer.from_crs(4269, 3857, always_xy=True)  # no datum shift, same as the service
    xs, ys = [], []
    for e, n in [(bbox[0], bbox[1]), (bbox[2], bbox[1]), (bbox[0], bbox[3]), (bbox[2], bbox[3])]:
        x, y = merc.transform(*sp_to_lonlat(e, n))
        xs.append(x); ys.append(y)
    box = (min(xs), min(ys), max(xs), max(ys))
    pages = {}

    def node(i):
        p = i // 64
        if p not in pages:
            pages[p] = json.loads(fetch(f"{SCENE}/nodepages/{p}", f"state/buildings3d/page-{p}.json",
                                        layer="3D buildings index").read_text())["nodes"]
        return pages[p][i % 64]

    fetch(SCENE, "state/buildings3d/layer.json", layer="3D buildings description")
    todo, leaves = [0], []
    while todo:
        nd = node(todo.pop())
        c, h = nd["obb"]["center"], nd["obb"]["halfSize"]
        r = math.sqrt(sum(v * v for v in h))
        if c[0] + r < box[0] or c[0] - r > box[2] or c[1] + r < box[1] or c[1] - r > box[3]:
            continue
        if nd.get("children"):
            todo += nd["children"]
        elif nd.get("mesh"):
            leaves.append(nd["index"])
            res = nd["mesh"]["geometry"]["resource"]
            fetch(f"{SCENE}/nodes/{res}/geometries/0", f"state/buildings3d/node-{nd['index']}.bin",
                  layer="3D buildings mesh")
    (RAW / "state/buildings3d/leaves.json").write_text(json.dumps(
        [{"index": i, "center": node(i)["obb"]["center"], "mesh": node(i)["mesh"]} for i in sorted(leaves)]))
    log(f"  3D buildings: {len(leaves)} pieces")


def main():
    log("OpenStreetMap"); osm = fetch_osm("--refresh-osm" in sys.argv)
    log("Study area"); find_study_area(osm)
    log("State building outlines")
    fetch_vector("2D_Building_Footprints/FeatureServer/0", "state/footprints", "2D building footprints 2023")
    log("State paved surfaces")
    fetch_vector("Impervious_Surface_Land_Connecticut_2023/FeatureServer/1", "state/impervious", "Impervious surface 2023")
    log("Ground height")
    fetch_raster("elevation/Statewide2023_CTspNAD83_2011", "state/dem", 2, "Bare-earth DEM 2023")
    log("Highest surface")
    fetch_raster("elevation/MaxSurfaceHeight_2023", "state/surface", 4, "Maximum surface height 2023")
    if "--aerial" in sys.argv:           # 190 MB, and only for checking positions and the overlay pictures
        log("Aerial photos")
        fetch_raster("images/Ortho_2023_CTspNAD83_2011", "state/ortho", 0.5, "Aerial photos 2023", bands="0,1,2")
    log("3D buildings"); fetch_buildings_3d()
    log("Survey marks")
    fetch(f"https://geodesy.noaa.gov/api/nde/radial?lat={SEED_LAT}&lon={SEED_LON}&radius=1",
          "ngs/marks.json", layer="National Geodetic Survey marks",
          agent=f"Python-urllib/{sys.version_info[0]}.{sys.version_info[1]}")  # it answers 404 to unknown names


if __name__ == "__main__":
    main()
