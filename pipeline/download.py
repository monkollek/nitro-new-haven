"""Fetch the raw files again, from the list in data/downloads.json. Needs only Python itself, no extra packages.

    python3 pipeline/download.py                          show every area and layer, and what is here
    python3 pipeline/download.py --area college-street    show what that area would fetch, with sizes
    python3 pipeline/download.py --area college-street --go      fetch it
    python3 pipeline/download.py --layer ground-height --go      one layer
    python3 pipeline/download.py --check                  compare the files here with the list. No downloading

Files already here are skipped. Every new file is compared with the size and SHA-256 fingerprint of the one we used. One
that differs is saved beside its place as NAME.changed and never put in use by itself. Downloads are only data: nothing
in them is ever run.
"""
import argparse
import datetime
import fnmatch
import gzip
import hashlib
import json
import lzma
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIST = ROOT / "data" / "downloads.json"
AGENT = "small-area-map-extract/0.1 (one-off clipped download, cached)"
PAUSE = {"commons.wikimedia.org": 5, "upload.wikimedia.org": 5, "thumb.wikimedia.org": 5}   # seconds between files, for sites that ask for patience
GOOD, BAD = ("already here", "fetched", "unpacked", "rebuilt"), ("changed", "dead link", "refused", "no answer", "damaged", "no room")


def sha(b): return hashlib.sha256(b).hexdigest()
def mb(n): return f"{n / 1e6:.1f} MB"


def full_url(e):
    q = urllib.parse.urlencode(e.get("params") or {})
    return f"{e['url']}?{q}" if q else e["url"]


def ask(e, most):
    """The file's bytes. Never reads more than `most`, so a wrong answer cannot fill the disk."""
    req = urllib.request.Request(full_url(e), headers={"User-Agent": e.get("agent", AGENT), "Accept-Encoding": "gzip"})
    with urllib.request.urlopen(req, timeout=120) as r:
        body = r.read(most + 1)
        if len(body) > most: raise ValueError(f"much bigger than ours ({mb(e['bytes'] or 0)}), so it was not kept")
        if r.headers.get("Content-Encoding") == "gzip" or body[:2] == b"\x1f\x8b": body = gzip.decompress(body)
    start = body.lstrip()[:200].lower()
    if start.startswith((b"<html", b"<!doc")) or start.startswith(b'{"error":'): raise ValueError("the site sent an error page, not the file")
    return body


def what_changed(e, new, old):
    if e["bytes"] is None: return "we never recorded a fingerprint for this one, so it cannot be compared"
    t = f"{len(new):,} bytes now, {e['bytes']:,} then"
    try:
        n = json.loads(new); t += f"; {len(n['features'])} records now"
        if old: o = json.loads(old); t += f", {len(o['features'])} then" + ("; the same records, in another order" if sorted(map(json.dumps, n["features"])) == sorted(map(json.dumps, o["features"])) else "")
    except (ValueError, KeyError, TypeError): pass
    return t


def note(e, path, status):
    """The note the map tools look for beside each file."""
    d = {k: v for k, v in e.items() if k not in ("path", "how", "kept", "leaves")}
    d.update(params=e.get("params") or {}, restored=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"), restored_as=status)
    path.with_name(path.name + ".source.json").write_text(json.dumps(d, indent=1, ensure_ascii=False) + "\n")


def rebuild(e, root):
    """The two lists of 3D building pieces are ours, made from the state's index pages."""
    pages, out = {}, []
    for i in e["leaves"]:
        f = root / f"data/raw/state/buildings3d/page-{i // 64}.json"
        if i // 64 not in pages: pages[i // 64] = json.loads(f.read_text())["nodes"]
        n = pages[i // 64][i % 64]; out.append({"index": i, "center": n["obb"]["center"], "mesh": n["mesh"]})
    return json.dumps(out).encode()


def one(e, root, blocked=(), room=None, live=False):
    """Bring back one file. Returns (what happened, a few words)."""
    path = (root / e["path"]).resolve()
    if not path.is_relative_to((root / "data/raw").resolve()): return "refused", "its place is outside data/raw"
    if path.exists():
        if e["sha256"] is None or sha(path.read_bytes()) == e["sha256"]: return "already here", ""
        return "damaged", "the file here is not the one we used. It was left alone; move it away to fetch it again"
    if e["how"] == "by hand": return "by hand", f"{e.get('why', 'needs your own sign-in')}: {e.get('page') or e['url']}"
    if room is not None and (e["bytes"] or 0) > room: return "no room", f"needs {mb(e['bytes'])}, and the folder limit leaves {mb(max(0, room))}"
    if e["how"] == "kept" and not live:
        body, status = lzma.decompress((ROOT / e["kept"]).read_bytes()), "unpacked"
    elif e["how"] == "rebuilt":
        try: body, status = rebuild(e, root), "rebuilt"
        except FileNotFoundError as x: return "no answer", f"needs {Path(x.filename).name} first"
    else:
        host = urllib.parse.urlparse(e["url"]).netloc
        if host in blocked: return "refused", f"{host} refused an earlier file, so it was not asked again"
        most = (e["bytes"] or 30_000_000) * 3 + 2_000_000
        for attempt in range(3):
            try: body, status = ask(e, most), "fetched"; break
            except urllib.error.HTTPError as x:
                if x.code in (404, 410): return "dead link", f"{x.code} from {full_url(e)[:160]}"
                if x.code in (401, 403, 429): return "refused", f"{x.code} from {host}. Wait a while, then try again"
                if attempt == 2: return "no answer", f"{x.code} from {host}"
            except ValueError as x: return "changed", str(x)
            except (urllib.error.URLError, TimeoutError, ConnectionError, OSError) as x:
                if attempt == 2: return "no answer", f"{host}: {getattr(x, 'reason', x)}"
            time.sleep(3 * 2 ** attempt)
    path.parent.mkdir(parents=True, exist_ok=True)
    if e["sha256"] is None or sha(body) != e["sha256"]:
        ours = ROOT / e["path"]
        aside = path.with_name(path.name + ".changed"); aside.write_bytes(body)
        return "changed", f"{what_changed(e, body, ours.read_bytes() if ours.exists() else None)}. Saved as {aside.name}"
    path.write_bytes(body); note(e, path, status)
    return status, ""


def folder_size(root):
    return sum(os.lstat(os.path.join(d, f)).st_blocks * 512 for d, _, fs in os.walk(root) for f in fs)


def table(files, root):
    rows = {}
    for e in files:
        r = rows.setdefault((e["area"], e["layer"]), [0, 0, 0, e["needed"]]); r[0] += 1; r[1] += e["bytes"] or 0; r[2] += (root / e["path"]).exists()
    print(f"{'area':16}{'layer':16}{'files':>6}{'here':>6}{'size':>11}  for")
    for (a, l), (n, size, here, why) in sorted(rows.items()): print(f"{a:16}{l:16}{n:6}{here:6}{mb(size):>11}  {why}")


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--area"); p.add_argument("--layer"); p.add_argument("--file", help="part of a path, or a pattern with *")
    p.add_argument("--go", action="store_true", help="really fetch"); p.add_argument("--check", action="store_true", help="only compare the files here")
    p.add_argument("--live", action="store_true", help="ask the site for today's version of the files we keep packed in data/kept/")
    p.add_argument("--to", type=Path, default=ROOT, help="put the files under another folder, for trying it out"); p.add_argument("--list", type=Path, default=LIST)
    a = p.parse_args(argv); data = json.loads(a.list.read_text()); files = data["files"]
    for key, asked in (("area", a.area), ("layer", a.layer)):
        known = sorted({e[key] for e in files})
        if asked and asked not in known: p.error(f"there is no {key} called {asked}. Choose from: {', '.join(known)}")
        if asked: files = [e for e in files if e[key] == asked]
    if a.file: files = [e for e in files if a.file in e["path"] or fnmatch.fnmatch(e["path"], a.file)]
    if not files: print("No file on the list fits that."); return 1
    root = a.to.resolve()
    if a.check:
        bad = 0
        for e in files:
            f = root / e["path"]
            if not f.exists() or e["sha256"] is None: continue
            if sha(f.read_bytes()) != e["sha256"]: bad += 1; print("DIFFERENT", e["path"])
        here = sum((root / e["path"]).exists() for e in files); print(f"{here} of {len(files)} files are here. {here - bad} match the list, {bad} do not."); return 1 if bad else 0
    if not a.go:
        table(files, root); todo = [e for e in files if not (root / e["path"]).exists()]
        print(f"\n{len(todo)} files are not here, {mb(sum(e['bytes'] or 0 for e in todo))}." + (" Add --go to fetch them." if todo else "")); return 0
    limit = data["limit_mb"] * 1048576 if root == ROOT else None; used = folder_size(ROOT) if limit else 0
    result, blocked = {}, set()
    for e in sorted(files, key=lambda e: e["how"] == "rebuilt"):       # what is made from other files comes last
        status, words = one(e, root, blocked, None if limit is None else limit - used, a.live)
        host = urllib.parse.urlparse(e["url"] or "").netloc
        if status == "refused": blocked.add(host)
        if status in ("fetched", "changed", "unpacked", "rebuilt"): used += e["bytes"] or 0
        result.setdefault(status, []).append((e, words))
        if status != "already here": print(f"  {status:12} {e['path']}  {words}", flush=True)
        if status in ("fetched", "changed"): time.sleep(PAUSE.get(host, 0.5))
    print("\n" + ", ".join(f"{len(v)} {k}" for k, v in result.items()))
    for s in BAD + ("by hand",):
        if s in result: print(f"\n{s.upper()}: {len(result[s])}"); [print(f"  {e['path']}\n      {w}") for e, w in result[s]]
    return 1 if any(s in result for s in BAD) else 0


if __name__ == "__main__":
    sys.exit(main())
