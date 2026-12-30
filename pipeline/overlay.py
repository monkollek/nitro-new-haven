"""Step 4: draw every layer on the state aerial photos. Writes docs/images/*.jpg."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
from shapely.geometry import box

from common import FT, ROOT, log, study_area
from layers import Grid, arcgis_polygons, area_polygon, load_osm

OUT = ROOT / "docs" / "images"
C = {"state building": (255, 221, 0), "osm building": (255, 70, 200), "state sidewalk": (0, 210, 255),
     "osm walk": (255, 255, 255), "osm crossing": (255, 140, 0), "osm road": (170, 170, 255),
     "tree": (70, 230, 70), "contour": (190, 130, 70), "ramp": (0, 255, 120), "kerb": (255, 40, 40),
     "unknown": (255, 0, 255), "area": (255, 255, 255)}
LEGEND = [("state building", "Building outline, state 2023"), ("osm building", "Building outline, OpenStreetMap"),
          ("state sidewalk", "Sidewalk surface, state 2023"), ("osm walk", "Sidewalk or path line, OpenStreetMap"),
          ("osm crossing", "Street crossing, OpenStreetMap"), ("osm road", "Road centre line, OpenStreetMap"),
          ("ramp", "Kerb tagged lowered or flush"), ("kerb", "Kerb tagged raised"), ("tree", "Tree, OpenStreetMap"),
          ("contour", "Ground height line, state lidar")]


def font(size):
    try:
        return ImageFont.load_default(size)
    except TypeError:
        return ImageFont.load_default()


class Picture:
    """A map picture covering a box in local metres at m metres per pixel."""

    def __init__(self, ortho, bounds, m, dim=1.0):
        self.x0, self.z0, x1, z1 = bounds
        self.m = m
        c0, r0 = ortho.index(self.x0, self.z0)
        c1, r1 = ortho.index(x1, z1)
        c0, r0, c1, r1 = [int(round(float(v) + .5)) for v in (c0, r0, c1, r1)]
        self.size = (round((x1 - self.x0) / m), round((z1 - self.z0) / m))
        a = ortho.a[:3, max(r0, 0):r1, max(c0, 0):c1].transpose(1, 2, 0)
        im = Image.fromarray(a).resize(self.size, Image.LANCZOS)
        self.im = im.point(lambda v: min(255, int(v * dim)))
        self.d = ImageDraw.Draw(self.im, "RGBA")
        self.box = box(*bounds)

    def px(self, xy):
        return [((x - self.x0) / self.m, (z - self.z0) / self.m) for x, z in np.asarray(xy)[:, :2]]

    def poly(self, g, line, width, fill=None):
        if not g.intersects(self.box):
            return
        for p in getattr(g, "geoms", [g]):
            if p.geom_type != "Polygon":
                continue
            if fill:                             # through a mask, so holes stay clear
                x, z = np.array(self.px(p.exterior.coords)).T
                a, b, c, d = [int(v) for v in (max(x.min(), 0), max(z.min(), 0), min(x.max() + 1, self.size[0]), min(z.max() + 1, self.size[1]))]
                if c > a and d > b:
                    m = Image.new("L", (c - a, d - b)); md = ImageDraw.Draw(m)
                    md.polygon([(u - a, v - b) for u, v in self.px(p.exterior.coords)], fill=fill)
                    for h in p.interiors:
                        md.polygon([(u - a, v - b) for u, v in self.px(h.coords)], fill=0)
                    self.im.paste(line, (a, b), m)
            for r in [p.exterior, *p.interiors]:
                self.d.line(self.px(r.coords), fill=line + (255,), width=width, joint="curve")

    def line(self, g, colour, width):
        if g is not None and g.intersects(self.box):
            self.d.line(self.px(g.coords), fill=colour + (255,), width=width)

    def dot(self, x, z, colour, r, square=False):
        (a, b), = self.px([(x, z)])
        f = self.d.rectangle if square else self.d.ellipse
        f([a - r, b - r, a + r, b + r], fill=colour + (255,), outline=(0, 0, 0, 255))

    def contours(self, dem, step, width):
        w, h = self.size
        k = max(2, round(1.0 / self.m))          # work at about 1 m, then draw full size
        X, Z = np.meshgrid(self.x0 + (np.arange(0, w, k) + .5 * k) * self.m, self.z0 + (np.arange(0, h, k) + .5 * k) * self.m)
        lv = np.floor(ndimage.gaussian_filter(dem.sample(X, Z), 2) / step)
        for r, c in zip(*np.nonzero((np.diff(lv, axis=1)[:-1] != 0) | (np.diff(lv, axis=0)[:, :-1] != 0))):
            self.d.rectangle([c * k, r * k, c * k + width, r * k + width], fill=C["contour"] + (230,))

    def text(self, x, z, s, size):
        (a, b), = self.px([(x, z)])
        self.d.text((a, b), s, fill="white", font=font(size), anchor="mm", stroke_width=max(2, size // 10), stroke_fill="black")

    def legend(self, items, size, title=""):
        f, pad = font(size), size // 2
        w = int(max(self.d.textlength(t, font=f) for _, t in items + [("", title)])) + size * 3
        h = int(size * 1.5 * (len(items) + bool(title))) + pad * 2
        off = self.size[1] - h - pad * 2         # bottom left corner
        self.d.rectangle([pad, off + pad, pad + w, off + pad + h], fill=(0, 0, 0, 215))
        y = off + pad * 2
        if title:
            self.d.text((pad * 2, y), title, font=f, fill="white"); y += int(size * 1.5)
        for k, t in items:
            self.d.rectangle([pad * 2, y + size * .15, pad * 2 + size, y + size * .95], fill=C[k] + (255,))
            self.d.text((pad * 2 + size * 1.6, y), t, font=f, fill="white"); y += int(size * 1.5)

    def scale_bar(self, metres, size):
        w, h = self.size; L = metres / self.m; t = f"{metres} m, north is up"
        bw = max(L, self.d.textlength(t, font=font(size))) + size
        x, y = w - bw - size / 2, h - size * 2.6
        self.d.rectangle([x, y, x + bw, h - size / 2], fill=(0, 0, 0, 215))
        self.d.text((x + size / 2, y + size * .2), t, font=font(size), fill="white")
        self.d.rectangle([x + size / 2, y + size * 1.5, x + size / 2 + L, y + size * 1.8], fill="white")

    def save(self, name, q=86):
        OUT.mkdir(parents=True, exist_ok=True)
        self.im.save(OUT / name, quality=q)
        log(f"  docs/images/{name}  {self.size[0]} x {self.size[1]}  {(OUT / name).stat().st_size / 1e6:.1f} MB")


ROADS = {"primary", "secondary", "tertiary", "residential", "unclassified", "trunk", "living_street"}
WALKS = {"footway", "path", "pedestrian", "steps", "cycleway"}


def draw(pic, L, w, trees=True, contour=1.0, tree_r=4):
    if contour:
        pic.contours(L["dem"], contour, max(1, w - 1))
    for g in L["walks"]:
        pic.poly(g, C["state sidewalk"], 1, 95)
    for _, t, g in L["osm_b"]:
        pic.poly(g, C["osm building"], w)
    for g in L["foot"]:
        pic.poly(g, C["state building"], w)
    osm = L["osm"]
    for i, t in osm.way_tags.items():
        hw = t.get("highway")
        if hw in ROADS:
            pic.line(osm.line(i), C["osm road"], w)
        elif hw in WALKS:
            pic.line(osm.line(i), C["osm crossing" if t.get("footway") == "crossing" else "osm walk"], w)
    for n, t in osm.node_tags.items():
        x, z = osm.nodes[n]
        if trees and t.get("natural") == "tree":
            pic.dot(x, z, C["tree"], tree_r)
        if t.get("kerb") in ("flush", "lowered", "no", "raised", "yes", "regular", "rolled"):
            pic.dot(x, z, C["ramp" if t["kerb"] in ("flush", "lowered", "no") else "kerb"], tree_r + 2, square=True)


def load():
    imp = arcgis_polygons("impervious")
    osm = load_osm()
    return {"ortho": Grid("ortho"), "dem": Grid("dem", FT), "osm": osm,
            "foot": [g for _, g, _ in arcgis_polygons("footprints")],
            "walks": [g for a, g, _ in imp if a["CateTitle"] == "sidewalk"],
            "imp_b": [g for a, g, _ in imp if a["CateTitle"] == "building"],
            "osm_b": osm.areas(lambda t: "building" in t)}


def main():
    L = load()
    area = area_polygon()
    log("Overlay pictures")
    p = Picture(L["ortho"], area.buffer(25).bounds, .4)
    draw(p, L, 2, contour=1.0, tree_r=3)
    p.poly(area, C["area"], 5)
    for name, (x, z) in study_area()["corners_local_m"].items():
        p.text(x, z, name, 26)
    p.legend(LEGEND, 30); p.scale_bar(100, 30)
    p.save("overlay-nine-squares.jpg", 82)

    # Close-up: Chapel Street from College to Church, found from the named streets.
    osm = L["osm"]
    from coverage import crossing_point
    ends = [crossing_point(osm, "Chapel Street", s) for s in ("College Street", "Church Street")]
    xs, zs = zip(*ends)
    b = (min(xs) - 45, min(zs) - 65, max(xs) + 45, max(zs) + 65)
    p = Picture(L["ortho"], b, FT / 2)
    draw(p, L, 3, contour=.5, tree_r=6)
    for s in ("College Street", "Temple Street", "Church Street"):
        p.text(*crossing_point(osm, "Chapel Street", s), s, 30)
    p.legend(LEGEND, 26, "Height lines every 0.5 m"); p.scale_bar(20, 26)
    p.save("overlay-chapel-street.jpg")

    # The datum correction, before and after, at one corner.
    x, z = crossing_point(osm, "Chapel Street", "Temple Street")
    half, pair = 32, []
    for fix in (False, True):
        q = Picture(L["ortho"], (x - half, z - half, x + half, z + half), .08)
        o = osm if fix else load_osm(corrected=False)
        draw(q, {**L, "osm": o, "osm_b": o.areas(lambda t: "building" in t)}, 3, contour=0, tree_r=6)
        q.d.rectangle([0, 0, q.size[0], 44], fill=(0, 0, 0, 215))
        q.d.text((12, 8), "After the correction" if fix else "Before: OpenStreetMap lines sit 1 m too far north", font=font(26), fill="white")
        pair.append(q.im)
    im = Image.new("RGB", (pair[0].width * 2 + 12, pair[0].height), "white")
    im.paste(pair[0], (0, 0)); im.paste(pair[1], (pair[0].width + 12, 0))
    im.save(OUT / "alignment-before-after.jpg", quality=86)


if __name__ == "__main__":
    main()
