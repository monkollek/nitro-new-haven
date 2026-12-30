"""The download script: tried on a small web server on this computer, never on the real sites."""
import hashlib
import http.server
import json
import lzma
import sys
import tempfile
import threading
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "pipeline"))
import download  # noqa: E402

FILES = {"/good": b"the same as before", "/new": b"something else", "/page": b"<!DOCTYPE html><p>Moved</p>", "/huge": b"x" * 3_000_000}


class Site(http.server.BaseHTTPRequestHandler):
    asked = []

    def do_GET(self):
        Site.asked.append(self.path); body = FILES.get(self.path)
        self.send_response(429 if self.path == "/busy" else 200 if body else 404); self.end_headers(); self.wfile.write(body or b"")

    def log_message(self, *a): pass


class Download(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.site = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Site); threading.Thread(target=cls.site.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls): cls.site.shutdown(); cls.site.server_close()

    def setUp(self): self.dir = tempfile.TemporaryDirectory(); self.root = Path(self.dir.name).resolve(); Site.asked.clear()
    def tearDown(self): self.dir.cleanup()

    def entry(self, at, body=b"the same as before", **more):
        return {"path": "data/raw/x/file.txt", "url": f"http://127.0.0.1:{self.site.server_port}{at}", "params": {}, "bytes": len(body), "sha256": hashlib.sha256(body).hexdigest(), "how": "fetch", "note_layer": "x", "layer": "x"} | more

    def test_fetches_once_then_skips(self):
        e = self.entry("/good"); f = self.root / e["path"]
        self.assertEqual(download.one(e, self.root)[0], "fetched"); self.assertEqual(f.read_bytes(), FILES["/good"])
        self.assertEqual(json.loads(f.with_name("file.txt.source.json").read_text())["url"], e["url"])
        self.assertEqual(download.one(e, self.root)[0], "already here"); self.assertEqual(Site.asked, ["/good"])

    def test_a_changed_file_is_set_aside_and_never_used(self):
        e = self.entry("/new"); self.assertEqual(download.one(e, self.root)[0], "changed")
        self.assertFalse((self.root / e["path"]).exists()); self.assertTrue((self.root / (e["path"] + ".changed")).exists())

    def test_reports_dead_links_error_pages_and_refusals(self):
        self.assertEqual(download.one(self.entry("/gone"), self.root)[0], "dead link")
        self.assertEqual(download.one(self.entry("/busy"), self.root)[0], "refused")
        for at in ("/page", "/huge"): self.assertEqual(download.one(self.entry(at), self.root)[0], "changed")
        self.assertEqual([f for f in self.root.rglob("*") if f.is_file()], [])

    def test_leaves_a_file_that_was_edited_alone(self):
        e = self.entry("/good"); f = self.root / e["path"]; f.parent.mkdir(parents=True); f.write_bytes(b"mine")
        self.assertEqual(download.one(e, self.root)[0], "damaged"); self.assertEqual(f.read_bytes(), b"mine"); self.assertEqual(Site.asked, [])

    def test_stays_in_its_folder_and_inside_the_limit(self):
        self.assertEqual(download.one(self.entry("/good", path="data/raw/../../out.txt"), self.root)[0], "refused")
        self.assertEqual(download.one(self.entry("/good"), self.root, room=5)[0], "no room"); self.assertEqual(Site.asked, [])


class List(unittest.TestCase):
    def test_every_line_is_complete_and_kept_copies_are_exact(self):
        data = json.loads((ROOT / "data/downloads.json").read_text()); paths = [e["path"] for e in data["files"]]
        self.assertEqual(len(paths), len(set(paths)))
        for e in data["files"]:
            for k in ("layer", "area", "retrieved", "needed", "used_for", "how", "source"): self.assertTrue(e[k], (e["path"], k))
            self.assertIn(e["area"], data["areas"])
            if e["how"] == "kept": self.assertEqual(hashlib.sha256(lzma.decompress((ROOT / e["kept"]).read_bytes())).hexdigest(), e["sha256"], e["path"])
            elif e["how"] != "rebuilt": self.assertTrue(e["url"].startswith("https://"))


if __name__ == "__main__":
    unittest.main()
