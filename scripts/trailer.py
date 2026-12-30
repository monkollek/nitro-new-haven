"""Makes trailer/trailer.mp4 and trailer/trailer.gif from the pictures the game draws. Development only.

1. .venv/bin/python scripts/trailer.py catch FOLDER   waits for the pictures and the video, then stops by itself
2. open http://localhost:5173/?trailer and, in the browser's console: await trailer.render()
3. .venv/bin/python scripts/trailer.py gif FOLDER     makes the GIF
FOLDER is for temporary pictures, about 350 MB. Delete it afterwards.
"""
import glob, http.server, json, pathlib, re, struct, sys, threading

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "trailer"
PORT = 4191


def box(kind, *parts):
    b = b"".join(parts)
    return struct.pack(">I", len(b) + 8) + kind + b


def full(kind, version, flags, *parts): return box(kind, struct.pack(">I", version << 24 | flags), *parts)


def mp4(info, data):
    """The smallest correct file round H.264 pictures that are already compressed: one track, no sound."""
    sizes, keys, w, h, fps = info["sizes"], info["keys"], info["wide"], info["high"], info["fps"]
    n, scale, each = len(sizes), fps * 1000, 1000
    assert sum(sizes) == len(data)
    turn = struct.pack(">9i", 0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000)
    colour = box(b"colr", b"nclx", struct.pack(">HHHB", 1, 13 if info["colour"]["transfer"] == "iec61966-2-1" else 1, 1, 0))  # HD video colours, with the brightness curve the browser used
    entry = box(b"avc1", bytes(6), struct.pack(">H", 1), bytes(16), struct.pack(">HHIIIH", w, h, 0x480000, 0x480000, 0, 1), bytes(32), struct.pack(">Hh", 24, -1),
                box(b"avcC", bytes.fromhex(info["avcC"])), colour)
    def moov(at):
        table = box(b"stbl", full(b"stsd", 0, 0, struct.pack(">I", 1), entry), full(b"stts", 0, 0, struct.pack(">III", 1, n, each)),
                    full(b"stss", 0, 0, struct.pack(f">I{len(keys)}I", len(keys), *[k + 1 for k in keys])), full(b"stsc", 0, 0, struct.pack(">IIII", 1, 1, n, 1)),
                    full(b"stsz", 0, 0, struct.pack(f">II{n}I", 0, n, *sizes)), full(b"stco", 0, 0, struct.pack(">II", 1, at)))
        media = box(b"minf", full(b"vmhd", 0, 1, bytes(8)), box(b"dinf", full(b"dref", 0, 0, struct.pack(">I", 1), full(b"url ", 0, 1))), table)
        track = box(b"trak", full(b"tkhd", 0, 3, struct.pack(">IIIII", 0, 0, 1, 0, n * each), bytes(8), struct.pack(">HHHH", 0, 0, 0, 0), turn, struct.pack(">II", w << 16, h << 16)),
                    box(b"mdia", full(b"mdhd", 0, 0, struct.pack(">IIIIHH", 0, 0, scale, n * each, 0x55C4, 0)), full(b"hdlr", 0, 0, bytes(4), b"vide", bytes(12), b"video\0"), media))
        return box(b"moov", full(b"mvhd", 0, 0, struct.pack(">IIII", 0, 0, scale, n * each), struct.pack(">IH", 0x10000, 0x100), bytes(10), turn, bytes(24), struct.pack(">I", 2)), track)
    head = box(b"ftyp", b"isom", struct.pack(">I", 512), b"isomiso2avc1mp41")
    at = len(head) + len(moov(0)) + 8  # the list goes before the pictures, so a web page can start playing at once
    return head + moov(at) + box(b"mdat", data)


def catch(folder):
    folder.mkdir(parents=True, exist_ok=True); OUT.mkdir(exist_ok=True)
    class Take(http.server.BaseHTTPRequestHandler):
        def allow(self, code):
            self.send_response(code)
            for k in ("origin", "headers", "methods"): self.send_header(f"access-control-allow-{k}", "http://localhost:5173" if k == "origin" else "*")
            self.end_headers()
        def do_OPTIONS(self): self.allow(204)
        def do_POST(self):
            b = self.rfile.read(int(self.headers["content-length"])); picture = re.fullmatch(r"/picture/(\d{1,5})", self.path)
            if picture: (folder / f"{int(picture[1]):05d}.jpg").write_bytes(b)
            elif self.path == "/video":
                k = struct.unpack(">I", b[:4])[0]; info = json.loads(b[4:4 + k])
                (OUT / "trailer.mp4").write_bytes(mp4(info, b[4 + k:])); (folder / "shots.json").write_text(json.dumps(info["shots"]))
                print("trailer.mp4", (OUT / "trailer.mp4").stat().st_size, "bytes", len(info["sizes"]), "pictures", info["colour"], flush=True)
            self.allow(200); self.wfile.write(b"ok")
            if self.path == "/video": threading.Thread(target=server.shutdown).start()
        def log_message(self, *a): pass
    server = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), Take); server.serve_forever()


def gif(folder, wide=640, colours=64, fps=20.0, dither=4, calm=15, strong=20, name="trailer.gif"):
    """One palette for each shot. A dot that has hardly changed since the last picture is left as it was: that is most of the saving.
    A shot from a camera that stands still changes few dots, so it can have twice the colours for little extra size."""
    import numpy as np
    from PIL import Image
    high = wide * 9 // 16; files = sorted(glob.glob(str(folder / "*.jpg"))); shots = json.loads((folder / "shots.json").read_text())
    grain = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 - 0.47
    grain = np.tile(grain, (high // 4 + 1, wide // 4 + 1))[:high, :wide, None] * dither
    picked = [min(len(files) - 1, round(k * 60 / fps)) for k in range(int(len(files) * fps / 60))]
    clear = min(255, 2 * colours - 1); seen, out = None, []  # the last colour means "leave this dot as it was"
    for first, last in shots:
        mine = [k for k in picked if first <= k < last]
        pictures = [np.asarray(Image.open(files[k]).convert("RGB").resize((wide, high), Image.LANCZOS)).astype(np.int16) for k in mine]
        dots = np.concatenate(pictures[::max(1, len(pictures) // 14)]).reshape(-1, 3); r, g, b = dots.T
        cool = dots[(np.minimum(g, b) - r > 22) & (b - r > 25)]  # the chair's teal and the flames' blue are few dots, but they matter most: count them again and again
        dots = np.concatenate([dots] + [cool] * min(strong, len(dots) // (12 * max(1, len(cool))))); dots = dots[: len(dots) // wide * wide]
        still = np.median(np.abs(pictures[0] - pictures[-1]).max(2)) < 3; many = clear if still else colours - 1
        palette = Image.fromarray(dots.reshape(-1, wide, 3).astype("uint8")).quantize(many, method=Image.Quantize.MEDIANCUT, kmeans=2)
        table = np.array(palette.getpalette()[: 3 * many], np.int16).reshape(-1, 3)
        for n, p in enumerate(pictures):
            q = np.asarray(Image.fromarray(np.clip(p + grain, 0, 255).astype("uint8")).quantize(palette=palette, dither=Image.Dither.NONE))
            if n == 0: f, seen = q.copy(), table[q]
            else:
                keep = np.abs(seen - p).max(2) <= calm + np.abs(table[q] - p).max(2)
                f = np.where(keep, clear, q); seen = np.where(keep[..., None], seen, table[q])
            g = Image.fromarray(f.astype("uint8"), "P"); g.putpalette(table.astype("uint8").flatten().tolist() + [0, 0, 0] * (clear + 1 - len(table))); out.append(g)
    OUT.mkdir(exist_ok=True); path = OUT / name
    out[0].save(path, save_all=True, append_images=out[1:], duration=round(1000 / fps), loop=0, transparency=clear, disposal=1, optimize=False)
    print(f"{name}: {wide} x {high}, {colours} colours, {fps:g} a second, {len(out)} pictures, {path.stat().st_size / 1e6:.2f} MB", flush=True)


if __name__ == "__main__":
    what, folder = sys.argv[1], pathlib.Path(sys.argv[2])
    catch(folder) if what == "catch" else gif(folder, *[float(a) if "." in a else int(a) for a in sys.argv[3:9]], **({"name": sys.argv[9]} if len(sys.argv) > 9 else {}))
