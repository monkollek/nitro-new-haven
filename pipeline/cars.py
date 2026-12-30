"""Step 9: cars. Turns the two downloaded car packs into data/build/cars.* and one shared picture, public/traffic/cars.webp.

The packs are "Generic passenger car pack" and "Generic civil service vehicles pack" by comrade1280 on Sketchfab (CC BY 4.0).
Sketchfab needs a sign-in, so they are downloaded by hand into data/raw/cars/. Lettering is left out, and there are no
number plates. scripts/build-cars.mjs then thins the shapes for the game.

In the picture, a car body is stored in two parts: red is everything that is not paint, and green minus red is paint. The
game can then give every car its own colour. Lamps and wheels keep their real colours.
"""
import io
import json
import zipfile

import numpy as np
from PIL import Image
from shapely.geometry import MultiPoint

from common import BUILD, RAW, ROOT, log

PACKS = {"passenger": "generic_passenger_car_pack.zip", "service": "generic_civil_service_vehicles_pack.zip"}
OUT = ROOT / "public" / "traffic"
SIZE, TILE = 2048, 512
# Our name, the pack, its body part, and how much bigger we draw it. The bus is 10 m long in the pack; city buses are about 12 m.
CARS = [("compact", "passenger", "Compact Body", 1), ("coupe", "passenger", "Coupe Body", 1), ("hatchback", "passenger", "Hatchback Body", 1),
        ("minivan", "passenger", "minivan body", 1), ("pickup", "passenger", "Pickup Body", 1), ("sedan", "passenger", "Sedan Body", 1),
        ("suv", "passenger", "SUV Body", 1), ("wagon", "passenger", "Wagon Body", 1), ("bus", "service", "citybus", 1.15)]
PLAIN, LAMP, GLASS = 0, 1, 2               # what a corner belongs to: a body with paint, something with its own colours, or glass
linear = lambda s: np.where(s <= .04045, s / 12.92, ((s + .055) / 1.055) ** 2.4)
screen = lambda l: np.where(l <= .0031308, l * 12.92, 1.055 * np.clip(l, 0, None) ** (1 / 2.4) - .055)


class Pack:
    TYPES = {5126: "<f4", 5125: "<u4", 5123: "<u2", 5121: "u1"}; WIDTH = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}

    def __init__(self, name):
        self.zip = zipfile.ZipFile(RAW / "cars" / PACKS[name]); self.g = json.loads(self.zip.read("scene.gltf")); self.bin = self.zip.read(self.g["buffers"][0]["uri"]); self.parts = []
        for n in self.g["scenes"][0]["nodes"]: self.walk(n, np.eye(4))

    def read(self, i):
        a = self.g["accessors"][i]; v = self.g["bufferViews"][a["bufferView"]]; t = np.dtype(self.TYPES[a["componentType"]]); w = self.WIDTH[a["type"]]
        return np.ndarray((a["count"], w), t, self.bin, v.get("byteOffset", 0) + a.get("byteOffset", 0), (v.get("byteStride") or t.itemsize * w, t.itemsize)).copy()

    def walk(self, i, m):
        n = self.g["nodes"][i]
        if "matrix" in n: m = m @ np.array(n["matrix"]).reshape(4, 4).T
        assert not {"rotation", "scale", "translation"} & set(n)
        for p in self.g["meshes"][n["mesh"]]["primitives"] if "mesh" in n else []:
            a = p["attributes"]; mat = self.g["materials"][p["material"]]; tex = mat.get("pbrMetallicRoughness", {}).get("baseColorTexture")
            turn = np.linalg.inv(m[:3, :3]).T; nor = self.read(a["NORMAL"]) @ turn.T
            self.parts.append({"name": n["name"], "material": mat["name"], "at": self.read(a["POSITION"]) @ m[:3, :3].T + m[:3, 3], "normal": nor / np.linalg.norm(nor, axis=1, keepdims=True),
                               "uv": self.read(a["TEXCOORD_0"]), "index": self.read(p["indices"]).ravel().astype(int), "picture": self.g["images"][self.g["textures"][tex["index"]]["source"]]["uri"] if tex else None})
        for c in n.get("children", []): self.walk(c, m)

    def picture(self, uri):
        return Image.open(io.BytesIO(self.zip.read(uri))).convert("RGB")


def pieces(index, at):
    """Which loose piece each triangle belongs to. Corners in the same place count as joined."""
    _, same = np.unique(np.round(at, 4), axis=0, return_inverse=True); t = same.ravel()[index].reshape(-1, 3); label = np.arange(t.max() + 1)
    while True:
        low = label[t].min(1); new = label.copy(); np.minimum.at(new, t.ravel(), np.repeat(low, 3)); new = new[new]
        if (new == label).all(): return label[t[:, 0]]
        label = new


def seen(v, tris):
    """Which triangles can be seen from outside, tried from 60 directions round and above. Seats and engines are dropped."""
    a, b, c = (v[tris[:, k], :3] for k in range(3)); area = np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2; n = np.clip(np.ceil(area / .0006), 3, 400).astype(int)
    who = np.repeat(np.arange(len(tris)), n); rnd = np.random.default_rng(1); r, s = rnd.random((2, len(who))); far = r + s > 1; r[far], s[far] = 1 - r[far], 1 - s[far]
    p = a[who] + (b - a)[who] * r[:, None] + (c - a)[who] * s[:, None]; ok = np.zeros(len(tris), bool)
    for up in (-.12, .05, .3, .7, 1.3):
        for turn in np.arange(12) * np.pi / 6 + up:
            d = np.array([np.sin(turn) * np.cos(up), np.sin(up), np.cos(turn) * np.cos(up)]); x = np.array([np.cos(turn), 0, -np.sin(turn)]); y = np.cross(d, x)
            i, j = (np.floor(p @ w / .03).astype(int) for w in (x, y)); i -= i.min(); j -= j.min(); k = i * (j.max() + 1) + j; deep = p @ d; near = np.full(k.max() + 1, -np.inf); np.maximum.at(near, k, deep)
            ok[who[deep > near[k] - .05]] = True
    return ok


def split_paint(img, name):
    """Grey and paint amounts, both linear. A pixel is taken as so much grey plus so much of the body's one paint colour."""
    a = linear(np.asarray(img.resize((TILE, TILE), Image.LANCZOS)) / 255); strong = a.max(2) - a.min(2)
    if name == "suv":                      # charcoal paint has no colour of its own to find: its paint is the dark greys, and what is darker still is trim
        g = a.mean(2); body = (g > linear(np.float64(5 / 255))) & (g < linear(np.float64(56 / 255))); return np.where(body, g * .3, g), np.where(body, np.clip(g / linear(np.float64(28 / 255)), 0, 1.6) ** .4 * .72, 0)
    c = np.median(a[strong > np.percentile(strong, 97 if name == "bus" else 70)], 0); one = np.ones(3); m = np.array([[3, c.sum()], [c.sum(), c @ c]])
    grey, paint = np.moveaxis(np.einsum("ij,hwj->hwi", np.linalg.inv(m), np.stack([a.sum(2), a @ c], 2)), 2, 0)
    grey, paint = np.where(paint < 0, a.mean(2), grey), np.clip(paint, 0, None); paint = np.where(grey < 0, a @ c / (c @ c), paint); grey = np.clip(grey, 0, 1)
    log(f"  {name}: paint found is", (screen(c) * 255).round().astype(int).tolist(), f"on {np.mean(paint > .3):.0%} of its picture")
    return grey, np.clip(paint, 0, 1)


def main():
    packs = {n: Pack(n) for n in PACKS}; sheet = np.zeros((SIZE, SIZE, 3)); at_tile = lambda k: (k % 4 * TILE, k // 4 * TILE); cars, blob = [], []
    lamps = at_tile(len(CARS)); wheels = {}
    sheet[lamps[1]:lamps[1] + TILE, lamps[0]:lamps[0] + TILE] = linear(np.asarray(packs["passenger"].picture("textures/Optics_baseColor.jpeg").resize((TILE, TILE), Image.LANCZOS)) / 255)
    # The bus has the same lamps as the cars, in other places of its own sheet: it gets that sheet too
    lamps2 = at_tile(len(CARS) + 1); sheet[lamps2[1]:lamps2[1] + TILE, lamps2[0]:lamps2[0] + TILE] = linear(np.asarray(packs["service"].picture("textures/optics_tex_baseColor.jpeg").resize((TILE, TILE), Image.LANCZOS)) / 255)
    bodies = {n: [p for p in packs[pack].parts if p["name"].startswith(part + "_")] for n, pack, part, _ in CARS}
    middle = {n: np.mean([(p["at"].max(0) + p["at"].min(0)) / 2 for p in ps[:1]], 0) for n, ps in bodies.items()}
    others = [(p["at"].max(0) + p["at"].min(0)) / 2 for p in packs["passenger"].parts if "ody_Body" in p["name"]]
    for k, (name, pack, part, scale) in enumerate(CARS):
        parts = list(bodies[name]); src = packs[pack]
        if pack == "passenger":            # its wheels are the ones closer to it than to any other car
            for p in src.parts:
                c = (p["at"].max(0) + p["at"].min(0)) / 2
                if p["name"].startswith("Wheel") and np.hypot(*(c - middle[name])[[0, 2]]) < min(np.hypot(*(c - o)[[0, 2]]) for o in others) + .01: parts.append(p)
        # Straighten it: the smallest box round it from above gives its direction, and the red lamps tell which end is the back
        flat = np.concatenate([p["at"][:, [0, 2]] for p in parts]); box = np.array(MultiPoint(flat).minimum_rotated_rectangle.exterior.coords)[:4]
        sides = box[1:3] - box[:2]; along = sides[np.hypot(*sides.T).argmax()]; along = along / np.hypot(*along); centre = box.mean(0)
        lamp = next(p for p in parts if "ptics" in p["material"] or "optics" in p["material"]); look = np.asarray(src.picture(lamp["picture"])) / 255; uv = np.clip(lamp["uv"], 0, .999)
        c = look[(uv[:, 1] * look.shape[0]).astype(int), (uv[:, 0] * look.shape[1]).astype(int)]; red = c[:, 0] - c[:, 1:].max(1); s = (lamp["at"][:, [0, 2]] - centre) @ along
        if ((red * s).sum() > 0) != (name == "bus"): along = -along      # the bus has red lamps on its roof in front, so there it is the other way round
        side = np.array([-along[1], along[0]])   # to the right, when the front points to -z
        turn = lambda v: np.stack([v[:, [0, 2]] @ side, v[:, 1], -(v[:, [0, 2]] @ along)], 1)
        x0, y0 = at_tile(k); picture = next(p["picture"] for p in parts if p["picture"] and "ptics" not in p["material"]); grey, paint = split_paint(src.picture(picture), name)
        sheet[y0:y0 + TILE, x0:x0 + TILE] = np.stack([grey, np.clip(grey + paint, 0, 1), grey], 2)
        corners, index, hubs = [], [], []
        for p in parts:
            pos = turn(p["at"] - [centre[0], 0, centre[1]]) * scale; nor = turn(p["normal"]); uv = np.clip(p["uv"], 0, 1); hub = np.zeros((len(pos), 2)); tris = p["index"].reshape(-1, 3)
            if p["material"].lower().startswith("wheel") or p["material"] == "Wheek":
                if p["picture"] not in wheels:
                    n = len(wheels); wx, wy = np.array(at_tile(len(CARS) + 2 + n // 4)) + (n % 2 * 256, n // 2 % 2 * 256); wheels[p["picture"]] = (wx, wy)
                    sheet[wy:wy + 256, wx:wx + 256] = linear(np.asarray(src.picture(p["picture"]).resize((256, 256), Image.LANCZOS)) / 255)
                (tx, ty), wide, kind = wheels[p["picture"]], 256, LAMP
            elif "lass" in p["material"]: (tx, ty), wide, kind = (x0, y0), TILE, GLASS
            elif "ptics" in p["material"] or "optics" in p["material"]: (tx, ty), wide, kind = lamps if pack == "passenger" else lamps2, TILE, LAMP
            elif "ecal" in p["material"]: continue      # numbers and lettering
            else: (tx, ty), wide, kind = (x0, y0), TILE, PLAIN
            if p["name"].startswith("Wheel"): c = (pos.max(0) + pos.min(0)) / 2; hub[:] = c[1], c[2]; hubs.append(c)
            elif name == "bus" and kind == PLAIN:       # the wheels of the bus are loose pieces of its body
                loose = pieces(p["index"], pos)
                for q in np.unique(loose):
                    v = np.unique(tris[loose == q]); lo, hi = pos[v].min(0), pos[v].max(0)
                    if lo[1] < .08 and .7 < hi[1] - lo[1] < 1.25 and abs((hi[2] - lo[2]) / (hi[1] - lo[1]) - 1) < .08: hub[v] = (hi[1] + lo[1]) / 2, (hi[2] + lo[2]) / 2; hubs.append((hi + lo) / 2)
            uv = (uv * (wide - 2) + 1 + [tx, ty]) / SIZE
            index.append(tris + sum(map(len, corners))); corners.append(np.concatenate([pos, nor, uv, np.full((len(pos), 1), kind), hub], 1))
        v = np.concatenate(corners).astype("<f4"); i = np.concatenate(index).astype("<u4"); i = i[seen(v, i)]; lo, hi = v[:, :3].min(0), v[:, :3].max(0); v[:, 2] -= (lo[2] + hi[2]) / 2; v[:, 10] = np.where(v[:, 9] > 0, v[:, 10] - (lo[2] + hi[2]) / 2, 0)
        hub = np.array(hubs) - [0, 0, (lo[2] + hi[2]) / 2]; axles = [round(float(hub[hub[:, 2] < 0, 2].mean()), 3), round(float(hub[hub[:, 2] > 0, 2].mean()), 3)]
        cars.append({"name": name, "long": round(float(hi[2] - lo[2]), 3), "wide": round(float(hi[0] - lo[0]), 3), "high": round(float(hi[1]), 3), "axles": axles, "wheel": round(float(hub[:, 1].mean()), 3), "corners": len(v), "triangles": len(i), "from": sum(map(len, blob))})
        blob += [v.tobytes(), i.tobytes()]; log(f"  {name}: {cars[-1]['long']:.2f} x {cars[-1]['wide']:.2f} x {cars[-1]['high']:.2f} m, {len(i)} triangles, {len(hubs)} wheel parts, axles {axles}")
    BUILD.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    (BUILD / "cars.bin").write_bytes(b"".join(blob)); (ROOT / "data/car-sizes.json").write_text(json.dumps(cars, indent=1) + "\n")
    Image.fromarray((np.clip(screen(sheet), 0, 1) * 255 + .5).astype("uint8")).save(OUT / "cars.webp", quality=82, method=6, use_sharp_yuv=True); log(f"  traffic/cars.webp {(OUT / 'cars.webp').stat().st_size / 1000:.0f} KB")


if __name__ == "__main__":
    main()
