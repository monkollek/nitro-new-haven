"""Rebuild the map from the files in data/raw/. Downloads nothing. Then run: npm run tiles, and pipeline/slabs.py

    python pipeline/run.py             the steps the game's map needs
    python pipeline/run.py --checks    also compare the layers and redraw the overlay pictures. Needs the aerial photos
    python pipeline/run.py --assets    also remake the cars and sounds. Needs the packs and sounds that ask for a sign-in

Bring the files back first with pipeline/download.py if they are not here.

Each step runs as a program of its own. Some steps use random sample points with a fixed start, so running two in one
program would change the second one's results.
"""
import json
import subprocess
import sys

from common import ROOT

STEPS = ["coverage", "street", "trees", "minimap", "fronts", "fixtures", "markings", "traffic", "sources"]


def main():
    files = json.loads((ROOT / "data/downloads.json").read_text())["files"]
    gone = [e for e in files if e["needed"] == "rebuilding the map" and not (ROOT / e["path"]).exists()]
    if gone:
        raise SystemExit(f"{len(gone)} map files are not here, for example {gone[0]['path']}.\nFetch them with: python3 pipeline/download.py --area {gone[0]['area']} --go")
    steps = list(STEPS)
    if "--checks" in sys.argv: steps[1:1] = ["align", "overlay"]
    if "--assets" in sys.argv: steps[steps.index("traffic"):steps.index("traffic")] = ["cars", "sounds"]
    for name in steps:
        print(f"\n== {name}", flush=True); subprocess.run([sys.executable, "-W", "ignore", str(ROOT / f"pipeline/{name}.py")], check=True, cwd=ROOT)


if __name__ == "__main__":
    main()
