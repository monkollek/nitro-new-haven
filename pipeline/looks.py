"""Optional: turn seven free photos into the small pictures the game loads, in public/looks/.

The ground always faces the same way to our sun, so the photos' bumps are lit here, once, and cost nothing while riding.
Every picture keeps the average colour of the plain look, because distant ground is drawn in that plain colour.
"""
import io
import json
import zipfile

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

from common import BUILD, RAW, ROOT, fetch, log

FROM, OUT = RAW / "looks", ROOT / "public" / "looks"
SURFACES = ("Asphalt031", "Concrete034", "Grass004", "Bark001", "Bricks059")
STONE = "sandstone_blocks_08"
SKY = "kloofendal_48d_partly_cloudy_puresky"
SUN = np.array([-22.0, 38, -16])                        # as in src/render/scene.ts: where the light comes from
PLAIN = {"asphalt": 0x70747a, "concrete": 0xcfcac0, "grass": 0x86a06a, "ramp": 0xddd6c8, "bark": 0x7d6552}   # as in src/render/textures.ts
SKY_SIZE, SKY_EDGE, SKY_RANGE = 2048, 1.02, 2.0         # as in src/render/look.ts

linear = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)
screen = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - .055)
colour = lambda h: linear(np.array([h >> 16, h >> 8 & 255, h & 255]) / 255)


def get():
    for n in SURFACES:
        fetch("https://ambientcg.com/get", f"looks/{n}/{n}_1K-JPG.zip", params={"file": f"{n}_1K-JPG.zip"}, layer=f"Surface photos: {n}")
    for p in ("diff", "nor_gl"):
        fetch(f"https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{STONE}/{STONE}_{p}_1k.jpg", f"looks/{STONE}/{STONE}_{p}_1k.jpg", layer=f"Stone photo: {STONE}")
    fetch(f"https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/4k/{SKY}_4k.hdr", f"looks/{SKY}/{SKY}_4k.hdr", layer=f"Sky photo: {SKY}")


def photo(name, part):
    z = zipfile.ZipFile(FROM / name / f"{name}_1K-JPG.zip")
    return np.asarray(Image.open(io.BytesIO(z.read(f"{name}_1K-JPG_{part}.jpg"))).convert("RGB")) / 255


def lit(name, bumps, turn):
    """The photo in linear colours, with its bumps lit by our sun. Rows run down the picture, which is towards +v."""
    n = photo(name, "NormalGL") * 2 - 1
    c, s = np.cos(turn), np.sin(turn); sun = SUN / np.linalg.norm(SUN)
    along, across = sun[0] * c + sun[2] * s, -sun[0] * s + sun[2] * c
    shade = n[..., 0] * along - n[..., 1] * across + n[..., 2] * sun[1]
    return linear(photo(name, "Color")) * (1 + bumps * (np.clip(shade / sun[1], 0, 2) - 1))[..., None]


def even(a, reach):
    """Take out broad light and dark patches, which would show as a repeating pattern."""
    grey = a.mean(2); return a * (grey.mean() / ndimage.gaussian_filter(grey, reach, mode="wrap"))[..., None]


def save(name, a, plain, quality):
    if plain is not None:
        ratio = a / a.mean((0, 1)); a = colour(PLAIN[plain]) * (ratio.mean(2, keepdims=True) * .7 + ratio * .3)      # softer colours than the photo's
    OUT.mkdir(parents=True, exist_ok=True); f = OUT / f"{name}.webp"
    Image.fromarray((np.clip(screen(a), 0, 1) * 255 + .5).astype("uint8")).save(f, quality=quality, method=6)
    log(f"looks/{name}.webp", a.shape[1], "x", a.shape[0], f"{f.stat().st_size / 1000:.0f} KB")


def paving(turn, slabs, pixels, lines, streaks):
    """Sidewalk slabs 1.5 m across, each cut from another part of the concrete photo. Joints are ours."""
    src = lit("Concrete034", .8, turn); src = np.concatenate([src, src[:, ::-1]]); rnd = np.random.default_rng(4); n = pixels // slabs
    out = np.zeros((pixels, pixels, 3))
    for i in range(slabs):
        for j in range(slabs):
            s = np.roll(src, rnd.integers(0, 1024, 2), (0, 1)); s = np.rot90(s, 2 * rnd.integers(0, 2))
            s = np.asarray([np.asarray(Image.fromarray(s[..., k].astype("float32")).resize((n, n), Image.LANCZOS)) for k in range(3)]).transpose(1, 2, 0)
            out[i * n:(i + 1) * n, j * n:(j + 1) * n] = s * rnd.uniform(.94, 1.05)
    out = out.mean() + (out - out.mean()) * streaks
    big = Image.new("L", (pixels * 4, pixels * 4), 0); d = ImageDraw.Draw(big)
    if lines:
        for k in np.arange(0, pixels, lines): d.rectangle([0, k * 4, pixels * 4, k * 4 + 5], fill=45)
    else:
        for k in range(slabs + 1):
            w = pixels * 4 * .010 / (slabs * 1.5); p = k * n * 4
            d.rectangle([p - w, 0, p + w, pixels * 4], fill=150); d.rectangle([0, p - w, pixels * 4, p + w], fill=150)
    groove = np.asarray(big.resize((pixels, pixels), Image.LANCZOS)) / 255
    speck = ndimage.gaussian_filter(rnd.normal(size=(pixels, pixels)), .6, mode="wrap") * .05
    return out * (1 + speck)[..., None] * (1 - groove)[..., None]


def read_hdr(f):
    """A Radiance .hdr picture, upper half only."""
    b = f.read_bytes(); i = b.index(b"\n\n") + 2; e = b.index(b"\n", i); h, w = int(b[i:e].split()[1]), int(b[i:e].split()[3]); p = e + 1
    out = np.zeros((h // 2, 4, w), "uint8")
    for y in range(h // 2):
        assert b[p] == 2 and b[p + 1] == 2 and b[p + 2] << 8 | b[p + 3] == w; p += 4
        for c in range(4):
            x = 0; row = out[y, c]
            while x < w:
                k = b[p]
                if k > 128: row[x:x + k - 128] = b[p + 1]; x += k - 128; p += 2
                else: row[x:x + k] = np.frombuffer(b, "uint8", k, p + 1); x += k; p += k + 1
    e = out[:, 3].astype(float); return (out[:, :3] * np.where(e > 0, 2.0 ** (e - 136), 0)[:, None]).transpose(0, 2, 1)


def sky():
    """The sky as a round picture seen from below, with the horizon near the edge. The game can then look it up without
    trigonometry, for the sky itself and for the haze in front of every building."""
    a = read_hdr(FROM / SKY / f"{SKY}_4k.hdr"); h, w = a.shape[0] * 2, a.shape[1]
    grey = ndimage.gaussian_filter(a.mean(2), 4, mode=("nearest", "wrap")); sy, sx = np.unravel_index(grey.argmax(), grey.shape)
    log("sun in the photo:", f"{90 - (sy + .5) / h * 180:.0f} degrees up; in the game {np.degrees(np.arctan2(SUN[1], np.hypot(SUN[0], SUN[2]))):.0f}")
    g = ((np.arange(SKY_SIZE) + .5) / SKY_SIZE * 2 - 1) * SKY_EDGE; X, Z = np.meshgrid(g, g); r2 = X * X + Z * Z
    up = np.maximum((1 - r2) / (1 + r2), np.sin(np.radians(.4)))
    row = np.clip((90 - np.degrees(np.arcsin(up))) / 180 * h - .5, 0, h / 2 - 1)
    col = (sx + (np.arctan2(Z, X) - np.arctan2(SUN[2], SUN[0])) / (2 * np.pi) * w) % w
    s = np.stack([ndimage.map_coordinates(np.pad(a[..., k], ((0, 0), (0, 2)), "wrap"), [row, col], order=1) for k in range(3)], -1)
    ring = a[int(h * .2):int(h * .42)]; k = .42 / np.median(ring.mean(2)); log("sky brightness x", round(k, 2), "median colour", (np.median(ring, (0, 1)) * k).round(2))
    save("sky", np.clip(s * k / SKY_RANGE, 0, 1), None, 86)


def walls():
    """Brick, cut stone and polished granite, one above the other in one picture: src/render/look.ts takes them apart.
    Each holds only how much lighter or darker than its average a spot is (half of it, in linear light), because the
    colour comes from the building. Bumps are lit from above, which is right enough for a wall facing any way."""
    n = 512; out = []
    stone = lambda p: np.asarray(Image.open(FROM / STONE / f"{STONE}_{p}_1k.jpg").convert("RGB")) / 255
    for colours, bumps, depth, hue, strength in ((photo("Bricks059", "Color"), photo("Bricks059", "NormalGL"), .7, .6, .9), (stone("diff"), stone("nor_gl"), 1.6, .3, 1.5), (photo("Concrete034", "Color"), None, 0, 0, .7)):
        a = even(linear(colours), 90)
        if a.shape[0] < a.shape[1]: a = np.concatenate([a, a[:, ::-1]])     # a half-height photo
        if bumps is not None: b = bumps * 2 - 1; a = a * (1 + depth * (b[..., 1] * .75 + b[..., 0] * .3))[..., None]
        a = a.reshape(n, 2, n, 2, 3).mean((1, 3)); ratio = a / a.mean((0, 1)); ratio = ratio.mean(2, keepdims=True) * (1 - hue) + ratio * hue
        ratio = 1 + (ratio - 1) * strength
        if bumps is None:                                      # granite panels, 1 m across. The joints are ours
            for k in (0, n // 2): ratio[k:k + 2] *= .72; ratio[:, k:k + 2] *= .72
        out.append(ratio / ratio.mean((0, 1)) * .5)
    save("walls", np.concatenate(out), None, 70)


def main():
    get()
    turn = float(np.arctan2(*json.loads((BUILD / "street-state.json").read_text())["axis"][::-1]))   # paving runs along Chapel Street
    save("asphalt", even(lit("Asphalt031", 1.2, turn), 40), "asphalt", 62)
    save("grass", even(lit("Grass004", .8, turn), 60), "grass", 55)
    save("concrete", paving(turn, 4, 1024, 0, 1.1), "concrete", 72)
    save("ramp", paving(turn, 2, 512, 512 / 24, .5), "ramp", 72)
    b = even(linear(photo("Bark001", "Color")), 60); save("bark", b[:, :].reshape(512, 2, 256, 2, 3).mean((1, 3)), "bark", 70)
    sky(); walls()


if __name__ == "__main__":
    main()
