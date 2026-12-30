"""Optional: the pictures for the worn road and sidewalk, in public/looks/.

road.webp and slab.webp are grey: how much lighter or darker than its average each spot is (half of it), so the colour is
chosen in the game. wear.webp is one sheet with every small detail. The leaves on it are photos. The cracks, stains,
manhole cover, dirt and patches are drawn here by us. Nothing on it is a record of a real thing in New Haven.
"""
import json

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

from common import BUILD, fetch, log
from looks import OUT, even, lit, photo

PHOTOS = {"Asphalt015": "fine grey asphalt", "Concrete016": "plain grey concrete", "LeafSet021": "autumn maple leaves", "LeafSet008": "autumn leaves with toothed edges"}
SHEET = 1024
rnd = np.random.default_rng(28)


def get():
    for n, what in PHOTOS.items():
        fetch("https://ambientcg.com/get", f"looks/{n}/{n}_1K-JPG.zip", params={"file": f"{n}_1K-JPG.zip"}, layer=f"Surface photos: {n}, {what}")


def grey(name, a, size, contrast, quality):
    g = a.mean(2); g = g / g.mean()
    k = g.shape[0] // size; g = g.reshape(size, k, size, k).mean((1, 3))
    g = np.clip(.5 + (g - 1) * .5 * contrast, 0, 1); f = OUT / f"{name}.webp"
    Image.fromarray((g * 255 + .5).astype("uint8")).convert("RGB").save(f, quality=quality, method=6)
    log(f"looks/{name}.webp {size} px, {f.stat().st_size / 1000:.0f} KB, spread {g.std() * 2:.3f}")


def noise(h, w, *sizes, wrap="wrap"):
    """Soft cloudy noise, 0 to 1, that repeats without a seam."""
    n = sum(ndimage.gaussian_filter(rnd.normal(size=(h, w)), s, mode=wrap) * s * a for s, a in sizes)
    r = n.ravel().argsort().argsort().reshape(h, w) / (h * w - 1); return r


def rgba(colour, alpha):
    a = np.zeros((*alpha.shape, 4)); a[..., :3] = colour; a[..., 3] = np.clip(alpha, 0, 1) * 255; return a


step = lambda lo, hi, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - lo) / (hi - lo), 0, 1))
grid = lambda h, w: np.mgrid[0:h, 0:w] + .5


def leaves():
    out = []
    for n, cols, rows in (("LeafSet021", 4, 2), ("LeafSet008", 2, 3)):
        c, m = photo(n, "Color"), photo(n, "Opacity")[..., 0]; h, w = m.shape[0] // rows, m.shape[1] // cols
        for i in range(rows):
            for j in range(cols):
                a, b = c[i * h:(i + 1) * h, j * w:(j + 1) * w], m[i * h:(i + 1) * h, j * w:(j + 1) * w]
                label, k = ndimage.label(b > .5)
                if not k: continue
                keep = label == 1 + np.argmax(ndimage.sum(b > .5, label, range(1, k + 1))); y, x = np.nonzero(keep)
                s = np.s_[y.min():y.max() + 1, x.min():x.max() + 1]; a, b = a[s], (b * keep)[s]
                g = a.mean(2, keepdims=True); a = (g + (a - g) * .82) * np.array([1.0, .86, .8])        # duller and browner, as leaves lying for a while
                i4 = Image.fromarray((np.dstack([a, b]).clip(0, 1) * 255).astype("uint8"), "RGBA"); i4.thumbnail((200, 200), Image.LANCZOS); out.append(i4)
    return out


def tinted(leaf, size, dark):
    s = leaf.copy(); s.thumbnail((size, size), Image.LANCZOS); a = np.asarray(s).astype(float); warm = rnd.uniform(-.16, .1)
    a[..., :3] *= dark * np.array([1, 1 + warm, 1 + warm * .7]); return Image.fromarray(a.clip(0, 255).astype("uint8"), "RGBA").rotate(rnd.uniform(0, 360), expand=True, resample=Image.BICUBIC)


def heap(all_leaves, n):
    """Leaves blown against a kerb, along the bottom edge, thinning out upwards. 256 pixels are 0.8 m."""
    o = Image.new("RGBA", (256, 256))
    for k in range(n):
        s = tinted(all_leaves[rnd.integers(len(all_leaves))], int(rnd.uniform(19, 31)), rnd.uniform(.62, 1.02))
        y = 250 - min(225, rnd.exponential(30)); x = 128 + (rnd.random() - .5) * (246 - .35 * (250 - y))
        x, y = np.clip(x - s.width / 2, 3, 253 - s.width), np.clip(y - s.height / 2, 3, 253 - s.height)
        shade = Image.new("RGBA", s.size, (20, 16, 14, 255)); shade.putalpha(s.getchannel("A").point(lambda v: int(v * .4))); o.alpha_composite(shade, (int(x) + 1, int(y) + 1)); o.alpha_composite(s, (int(x), int(y)))
    return np.asarray(o).astype(float)


def crack(h, w, branches):
    """A thin crack that wanders along. 512 pixels are 5 m, so it is about 7 mm wide."""
    big = Image.new("L", (w * 4, h * 4)); d = ImageDraw.Draw(big)
    def walk(x, y, angle, length, wide):
        path = []
        while length > 0 and 24 < x < w * 4 - 24 and 24 < y < h * 4 - 24:
            path.append((x, y)); angle += rnd.normal(0, .3) - angle * .1 - (y / h / 4 - .5) * .12; s = rnd.uniform(9, 24); x += np.cos(angle) * s; y += np.sin(angle) * s; length -= s
        for p, q in zip(path, path[1:]): d.line([p, q], fill=int(rnd.uniform(120, 255)), width=max(1, int(rnd.uniform(.5, 1.2) * wide)))
        return path
    main = []
    while not main or main[-1][0] < w * 3.3:        # try again until one goes most of the way
        d.rectangle([0, 0, w * 4, h * 4], fill=0); main = walk(40, h * 2 + rnd.uniform(-60, 60), rnd.uniform(-.2, .2), w * 3.8, 3.4)
    for _ in range(branches):
        if len(main) > 9: x, y = main[rnd.integers(4, len(main) - 4)]; walk(x, y, rnd.choice([-1, 1]) * rnd.uniform(.5, 1.1), rnd.uniform(90, 420), 2.3)
    return np.asarray(big.resize((w, h), Image.LANCZOS)) / 255


def cover():
    """An iron manhole cover, flat, with a plain raised grid and no lettering. 256 pixels are 0.8 m."""
    n = 1024; y, x = grid(n, n) - n / 2; r = np.hypot(x, y) / n * .8; a = np.zeros((n, n, 4)); wear = noise(n, n, (60, 1), (9, .5))
    tread = ((np.abs((x / 34) % 1 - .5) < .3) & (np.abs((y / 34) % 1 - .5) < .3)).astype(float)
    tone = 86 + 20 * tread * (r < .29) + 14 * (np.abs(r - .315) < .012) - 34 * (np.abs(r - .336) < .005) + (wear - .5) * 26
    a[..., :3] = tone[..., None] * np.array([1.0, .985, .96]); a[..., 3] = 255 * step(.362, .357, r)
    return a.reshape(256, 4, 256, 4, 4).mean((1, 3))


def sheet():
    o = np.zeros((SHEET, SHEET, 4)); L = leaves(); log(f"{len(L)} leaves")
    put = lambda x, y, a: o.__setitem__(np.s_[y:y + a.shape[0], x:x + a.shape[1]], a)
    for k, n in enumerate((170, 120, 75, 30)): put(k * 256, 0, heap(L, n))
    for k in range(8):
        s = tinted(L[(k * 5 + 2) % len(L)], 88, .95); c = Image.new("RGBA", (128, 128)); c.alpha_composite(s, ((128 - s.width) // 2, (128 - s.height) // 2)); put(k * 128, 256, np.asarray(c).astype(float))
    for k, b in enumerate((5, 2)): put(k * 512, 384, rgba((34, 33, 33), crack(128, 512, b)))
    y, x = grid(256, 256) / 128 - 1; r = np.hypot(x, y)
    put(0, 512, cover())
    n = noise(256, 256, (22, 1), (6, .35)); put(256, 512, rgba((38, 37, 37), step(.95, .4, r + (n - .5) * .6) * step(1, .86, r) * (.55 + .45 * noise(256, 256, (9, 1), (3, .4)))))      # the dark ring round a cover, and damp patches
    n = noise(256, 256, (15, 1), (4, .3)); put(512, 512, rgba((42, 40, 38), step(.45, .85, n) * step(1, .55, r) * (.6 + .4 * noise(256, 256, (5, 1)))))              # a broken-up stain
    a = np.zeros((256, 256))
    for _ in range(11): cx, cy, s = rnd.normal(0, .3), rnd.normal(0, .42), rnd.uniform(.03, .15); a = np.maximum(a, np.exp(-(((x - cx) ** 2 + (y - cy) ** 2) / s ** 2)) * rnd.uniform(.45, 1))
    put(768, 512, rgba((26, 26, 28), a * step(1, .8, r)))                                                                                                          # drips of oil
    v, u = grid(128, 512); v = v / 128; n = noise(128, 512, (18, 1), (5, .4)); fine = noise(128, 512, (2.2, 1))
    put(0, 768, rgba((48, 44, 40), step(.06, .98, v + (n - .5) * .5) ** 1.6 * (.72 + .28 * fine)))                                                                  # dirt, thickest along the bottom edge
    tracks = np.exp(-((v - .22) / .1) ** 2) + np.exp(-((v - .78) / .1) ** 2) + .55 * np.exp(-((v - .5) / .09) ** 2); ends = np.sin(np.pi * u / 512) ** 2        # half of each piece lies over the next, and together they are even
    put(0, 896, rgba((40, 40, 42), tracks * ends * (.5 + .5 * n)))                                                                                                  # where tyres run, and a line of drips between
    v, u = grid(32, 512); put(512, 768, rgba((36, 33, 30), np.exp(-(((v / 32 - .5) + (noise(32, 512, (14, 1)) - .5) * .05) / .055) ** 2) * .9 + .3 * np.exp(-((v / 32 - .5) / .22) ** 2) * noise(32, 512, (8, 1))))   # the joint behind a kerb
    v, u = grid(128, 256); e = np.minimum(np.minimum(v, 128 - v), np.minimum(u, 256 - u)) + (noise(128, 256, (9, 1)) - .5) * 2.5
    put(512, 896, rgba((52, 52, 54), step(5, 9, e) * (.62 + .1 * noise(128, 256, (12, 1))) + .3 * step(3, 6, e) * step(12, 8, e)))                                    # a flat asphalt repair
    v, u = grid(128, 128); e = np.minimum(np.minimum(v, 128 - v), np.minimum(u, 128 - u)) + (noise(128, 128, (4, 1)) - .5) * 3; p = rgba((0, 0, 0), step(4, 7, e))
    t = 146 + (noise(128, 128, (16, 1), (3, .5)) - .5) * 26; q = np.hypot(v - 64, u - 64); lid = step(21, 19, q); t = t * (1 - lid) + lid * (88 + 12 * (np.abs(q - 13) < 2)) - 34 * (np.abs(q - 21) < 1.3)
    p[..., :3] = t[..., None] * np.array([1, .985, .96]); put(768, 896, p)                                                                                          # a pale concrete square with a small flat lid
    put(896, 896, rgba((109, 109, 112), np.ones((32, 32))))                                                                                                         # plain road, to go under hairline gaps between map tiles
    # Colour under the see-through parts, or small copies of the sheet would have dark edges
    rgb, al = o[..., :3], o[..., 3] / 255; solid = al > .02; near = ndimage.distance_transform_edt(~solid, return_distances=False, return_indices=True); o[..., :3] = rgb[near[0], near[1]]
    f = OUT / "wear.webp"; Image.fromarray(o.clip(0, 255).astype("uint8"), "RGBA").save(f, quality=80, alpha_quality=85, method=6, exact=True); log(f"looks/wear.webp {f.stat().st_size / 1000:.0f} KB")


def main():
    get(); turn = float(np.arctan2(*json.loads((BUILD / "street-state.json").read_text())["axis"][::-1]))
    grey("road", even(lit("Asphalt015", .35, turn), 60), 1024, .55, 60)
    grey("slab", lit("Concrete016", .7, turn), 512, 1, 78)
    sheet()


if __name__ == "__main__":
    main()
