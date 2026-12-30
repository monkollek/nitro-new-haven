"""Pipeline checks. Run: python -m unittest discover tests"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "pipeline"))
from common import (FT, ORIGIN_E_FT, ORIGIN_N_FT, RAW, WGS84_SHIFT_X, WGS84_SHIFT_Z, local_to_sp,  # noqa: E402
                    lonlat_to_sp, sp_to_local, sp_to_lonlat, wgs84_to_local)


class Coordinates(unittest.TestCase):
    # Answers from NOAA's own converter, https://geodesy.noaa.gov/NCAT/, NAD83(2011) to State Plane 0600.
    KNOWN = [(41.308, -72.926, 951645.433, 672999.055),            # near the centre of the Green
             (41.3078254472, -72.9264584999, 951519.334, 672935.711)]  # Center Church spire

    def test_matches_noaa(self):
        for lat, lon, e, n in self.KNOWN:
            ge, gn = lonlat_to_sp(lon, lat)
            self.assertAlmostEqual(float(ge), e, delta=.01)
            self.assertAlmostEqual(float(gn), n, delta=.01)

    def test_origin_and_axes(self):
        self.assertEqual([float(v) for v in sp_to_local(ORIGIN_E_FT, ORIGIN_N_FT)], [0, 0])
        x, z = sp_to_local(ORIGIN_E_FT + 1000, ORIGIN_N_FT + 1000)
        self.assertAlmostEqual(float(x), 304.8006, places=3)       # east is +x
        self.assertAlmostEqual(float(z), -304.8006, places=3)      # north is -z

    def test_round_trip(self):
        e, n = local_to_sp(*sp_to_local(950000.0, 671000.0))
        self.assertAlmostEqual(float(e), 950000, places=6)
        self.assertAlmostEqual(float(n), 671000, places=6)
        lon, lat = sp_to_lonlat(*lonlat_to_sp(-72.93, 41.31))
        self.assertAlmostEqual(float(lon), -72.93, places=9)
        self.assertAlmostEqual(float(lat), 41.31, places=9)

    def test_datum_shift_is_the_published_one(self):
        from pyproj import Transformer
        e, n = Transformer.from_crs(9057, 6434, always_xy=True).transform(-72.926, 41.308)
        x, z = sp_to_local(e, n)
        gx, gz = wgs84_to_local(-72.926, 41.308)
        self.assertAlmostEqual(float(x), float(gx), delta=.01)
        self.assertAlmostEqual(float(z), float(gz), delta=.01)
        self.assertGreater(WGS84_SHIFT_X ** 2 + WGS84_SHIFT_Z ** 2, .5)

    def test_survey_foot(self):
        self.assertAlmostEqual(FT, 0.3048006096, places=10)


@unittest.skipUnless((RAW / "state/dem-0-0.tif").exists(), "needs downloaded data")
class Layers(unittest.TestCase):
    def test_rasters_are_in_feet_and_become_metres(self):
        from layers import Grid
        dem = Grid("dem", FT)
        self.assertAlmostEqual(dem.cell, .6096, places=3)
        # NOAA bench mark U 3 near the Green is 8.245 m above NAVD88. Feet would give about 27.
        x, z = sp_to_local(*lonlat_to_sp(-72.9247222, 41.3072222))
        self.assertLess(abs(float(dem.sample([x], [z])[0]) - 8.245), 1.5)


if __name__ == "__main__":
    unittest.main()
