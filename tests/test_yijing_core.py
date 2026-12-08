# -*- coding: utf-8 -*-
"""
易经数理秘笈核心算法、古天文球面坐标与沙箱行为回归测试集。
要求：零第三方网络请求，不污染宿主真实用户目录与 Stellarium 配置。
"""

import math
import os
import re
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

import bazi_warp


def mod12_branch_index(n: int) -> int:
    """模 12 落十二地支索引 (0=子 .. 11=亥；整除余 0 落亥=11)。"""
    r = n % 12
    return 11 if r == 0 else r - 1


def digit_root(n: int) -> int:
    """众和数归九律：反复累加各位数字至一位数。"""
    n = abs(int(n))
    while n >= 10:
        n = sum(int(d) for d in str(n))
    return n


def solve_solar_ephemeris(lambda_deg: float, lat_deg: float = 36.0, eps_deg: float = 23.44):
    """依据太阳黄经计算赤经(度)、赤纬(度)、北天极距(度)、正午高度(度)与昼长(小时)。"""
    lam = math.radians(lambda_deg % 360.0)
    eps = math.radians(eps_deg)
    lat = math.radians(lat_deg)

    sin_dec = math.sin(eps) * math.sin(lam)
    dec = math.asin(max(-1.0, min(1.0, sin_dec)))
    dec_deg = math.degrees(dec)

    ra = math.atan2(math.cos(eps) * math.sin(lam), math.cos(lam))
    if ra < 0:
        ra += 2.0 * math.pi
    ra_deg = math.degrees(ra)

    polar_dist_deg = 90.0 - dec_deg
    noon_alt_deg = min(90.0, 90.0 - lat_deg + dec_deg)

    cos_h0 = max(-1.0, min(1.0, -math.tan(lat) * math.tan(dec)))
    day_hours = (2.0 * math.degrees(math.acos(cos_h0))) / 15.0
    return ra_deg, dec_deg, polar_dist_deg, noon_alt_deg, day_hours


class TestYijingNumberTheory(unittest.TestCase):
    def test_mod12_zero_maps_to_hai(self):
        # 模 12 余 0 归 12 (亥位，索引 11)
        self.assertEqual(mod12_branch_index(1), 0)   # 子
        self.assertEqual(mod12_branch_index(6), 5)   # 巳
        self.assertEqual(mod12_branch_index(12), 11) # 亥
        self.assertEqual(mod12_branch_index(24), 11) # 亥
        self.assertEqual(mod12_branch_index(360), 11)

    def test_360_halving_digital_root_converges_to_9(self):
        # 周天 360 连续对半分割至整数角度，众和数恒收敛于 9
        for angle in (360, 180, 90, 45):
            self.assertEqual(digit_root(angle), 9)
        self.assertEqual(digit_root(0), 0)
        self.assertEqual(digit_root(81), 9)


class TestSolarEphemerisSolver(unittest.TestCase):
    def test_equinoxes_and_solstices_luoyang_36n(self):
        # 春分 0°
        ra, dec, pol, alt, day = solve_solar_ephemeris(0.0)
        self.assertAlmostEqual(ra, 0.0, places=4)
        self.assertAlmostEqual(dec, 0.0, places=4)
        self.assertAlmostEqual(pol, 90.0, places=4)
        self.assertAlmostEqual(alt, 54.0, places=4)
        self.assertAlmostEqual(day, 12.0, places=4)

        # 夏至 90°
        ra, dec, pol, alt, day = solve_solar_ephemeris(90.0)
        self.assertAlmostEqual(ra, 90.0, places=4)
        self.assertAlmostEqual(dec, 23.44, places=4)
        self.assertAlmostEqual(pol, 66.56, places=4)
        self.assertAlmostEqual(alt, 77.44, places=4)
        self.assertGreater(day, 14.0)

        # 秋分 180°
        ra, dec, pol, alt, day = solve_solar_ephemeris(180.0)
        self.assertAlmostEqual(ra, 180.0, places=4)
        self.assertAlmostEqual(dec, 0.0, places=4)
        self.assertAlmostEqual(pol, 90.0, places=4)
        self.assertAlmostEqual(alt, 54.0, places=4)
        self.assertAlmostEqual(day, 12.0, places=4)

        # 冬至 270°
        ra, dec, pol, alt, day = solve_solar_ephemeris(270.0)
        self.assertAlmostEqual(ra, 270.0, places=4)
        self.assertAlmostEqual(dec, -23.44, places=4)
        self.assertAlmostEqual(pol, 113.44, places=4)
        self.assertAlmostEqual(alt, 30.56, places=4)
        self.assertLess(day, 10.0)


class TestFrontendDataIntegrity(unittest.TestCase):
    def test_coordinates12_js_contracts(self):
        js_path = os.path.join(ROOT, "js", "coordinates12.js")
        with open(js_path, "r", encoding="utf-8") as f:
            txt = f.read()

        # 校验 24 节气字典完整且覆盖 0..345°
        term_lons = [int(m) for m in re.findall(r"idx:\s*\d+,\s*name:\s*\"[^\"]+\",\s*season:[^}]*?lon:\s*(\d+)", txt)]
        self.assertEqual(len(term_lons), 24)
        self.assertEqual(term_lons, [i * 15 for i in range(24)])

        # 校验 HEX_DATABASE 完整定义 1..64 卦
        hex_keys = sorted(int(m) for m in re.findall(r"^\s*(\d+):\s*\{\s*name:\s*\"[^\"]+\",\s*symbol:", txt, re.M))
        self.assertEqual(hex_keys, list(range(1, 65)))

        # 校验 MANSION_CONSTELLATIONS 中 dRaDec 不含误用圆括号导致的标量退化 (regressed previously)
        m_start = txt.find("const MANSION_CONSTELLATIONS = {")
        m_end = txt.find("};", m_start)
        block = txt[m_start:m_end]
        self.assertNotRegex(block, r"dRaDec:\s*\[[^\]]*\([^)]*,[^)]*\)")

    def test_zhoutian360_url_gong_guard(self):
        js_path = os.path.join(ROOT, "js", "zhoutian360.js")
        with open(js_path, "r", encoding="utf-8") as f:
            txt = f.read()
        self.assertIn('urlParams.get("gong")', txt)
        self.assertIn("/^[1-9]$/.test(paramGong)", txt)


class TestBaziAndSandboxIsolation(unittest.TestCase):
    def test_parse_input_bazi(self):
        y, m, d, h, yhint = bazi_warp.parse_input_bazi("甲子 丙寅 戊午 庚申 1984")
        self.assertEqual((y, m, d, h, yhint), ("甲子", "丙寅", "戊午", "庚申", 1984))

        # 残缺输入不得伪造四柱，须返回 None
        y2, m2, d2, h2, _ = bazi_warp.parse_input_bazi("invalid")
        self.assertIsNone(y2)
        self.assertIsNone(m2)
        self.assertIsNone(d2)

    def test_deploy_to_stellarium_sandboxed(self):
        from datetime import datetime
        old_appdata = os.environ.get("APPDATA")
        with tempfile.TemporaryDirectory() as tmp:
            os.environ["APPDATA"] = tmp
            try:
                out = bazi_warp.deploy_to_stellarium(datetime(2026, 3, 20, 12, 0, 0), "丙午 辛卯 乙酉 壬午")
                self.assertTrue(out.startswith(tmp))
                self.assertTrue(os.path.isfile(out))
                with open(out, "r", encoding="utf-8") as f:
                    content = f.read()
                self.assertIn("2026:03:20T12:00:00", content)
            finally:
                if old_appdata is None:
                    os.environ.pop("APPDATA", None)
                else:
                    os.environ["APPDATA"] = old_appdata

    def test_generate_landscape_sandboxed_if_pil_installed(self):
        try:
            import PIL  # noqa: F401
        except ImportError:
            self.skipTest("Pillow not installed in environment")

        import generate_taiyi_landscape
        old_appdata = os.environ.get("APPDATA")
        with tempfile.TemporaryDirectory() as tmp:
            os.environ["APPDATA"] = tmp
            try:
                generate_taiyi_landscape.build_taiyi_landscape()
                ini_file = os.path.join(tmp, "Stellarium", "landscapes", "taiyi_jiugong", "landscape.ini")
                png_file = os.path.join(tmp, "Stellarium", "landscapes", "taiyi_jiugong", "taiyi_spherical.png")
                self.assertTrue(os.path.isfile(ini_file))
                self.assertTrue(os.path.isfile(png_file))
            finally:
                if old_appdata is None:
                    os.environ.pop("APPDATA", None)
                else:
                    os.environ["APPDATA"] = old_appdata


if __name__ == "__main__":
    unittest.main()
