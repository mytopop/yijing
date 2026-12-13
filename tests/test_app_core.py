"""原生桌面计算核心层契约测试（独立于 GUI 事件循环）."""

from __future__ import annotations

import json
import os
from datetime import datetime
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


class TestPortableConfig(unittest.TestCase):
    """验证便携 data/ 目录持久化与绝不静默覆盖规则."""

    def test_defaults_preserve_user_keys_and_fill_missing(self) -> None:
        from app.core.config import DEFAULT_SETTINGS, load_settings, save_settings

        with tempfile.TemporaryDirectory() as tmp:
            os.environ["YIJING_DATA_DIR"] = tmp
            try:
                settings_file = Path(tmp) / "settings.json"
                settings_file.write_text(
                    json.dumps({"latitude": 31.23, "theme": "night"}, ensure_ascii=False),
                    encoding="utf-8",
                )
                result = load_settings()
                self.assertEqual(result.status, "ok")
                self.assertEqual(result.data["latitude"], 31.23)
                self.assertEqual(result.data["theme"], "night")
                self.assertEqual(result.data["longitude"], DEFAULT_SETTINGS["longitude"])

                # 再次保存不得丢弃原有其它自定义扩展字段或已设值
                result.data["longitude"] = 121.47
                save_settings(result.data)
                reloaded = json.loads(settings_file.read_text(encoding="utf-8"))
                self.assertEqual(reloaded["latitude"], 31.23)
                self.assertEqual(reloaded["longitude"], 121.47)
                self.assertEqual(reloaded["theme"], "night")
            finally:
                os.environ.pop("YIJING_DATA_DIR", None)

    def test_corrupt_json_marks_unknown_and_backs_up_without_overwrite(self) -> None:
        from app.core.config import load_settings

        with tempfile.TemporaryDirectory() as tmp:
            os.environ["YIJING_DATA_DIR"] = tmp
            try:
                settings_file = Path(tmp) / "settings.json"
                broken_raw = "{broken json!!!"
                settings_file.write_text(broken_raw, encoding="utf-8")

                result = load_settings()
                self.assertEqual(result.status, "unknown")
                self.assertIsNotNone(result.backup_path)
                self.assertTrue(Path(result.backup_path).exists())
                # 原损坏文件必须保留原样，不得被默认配置悄悄覆写
                self.assertEqual(settings_file.read_text(encoding="utf-8"), broken_raw)
            finally:
                os.environ.pop("YIJING_DATA_DIR", None)


class TestMathAndAstronomyCore(unittest.TestCase):
    """验证离散数理、81宫、360周天大表与 24 节气/28 宿/64 卦核心."""

    def test_12step_pipeline_and_palaces(self) -> None:
        from app.core.math_engine import (
            LUOSHU_PALACES_EXACT,
            TAIYI_81_SUB_LABELS,
            ZHOUTIAN_360_PALACES,
            analyze_number,
        )

        self.assertEqual(len(LUOSHU_PALACES_EXACT), 9)
        self.assertEqual(len(TAIYI_81_SUB_LABELS), 81)
        self.assertEqual(len(ZHOUTIAN_360_PALACES), 9)

        # 数 7 走 12 步: 午(7)->丑(2)->申(9)->卯(4)->戌(11)->巳(6)->子(1)->未(8)->寅(3)->酉(10)->辰(5)->亥(0/12)
        res = analyze_number(7)
        self.assertEqual(res["branch"], "午")
        self.assertEqual(res["system"], "赤道(天)")
        self.assertEqual(res["digit_root"], 7)
        self.assertEqual(res["ju_index"], 1)
        self.assertEqual(len(res["steps_12"]), 12)
        self.assertEqual([s["branch"] for s in res["steps_12"][:4]], ["午", "丑", "申", "卯"])
        self.assertEqual(res["steps_12"][-1]["branch"], "亥")

        # 360 处于第 5 矩 (81*4=324, 325..405)
        res_360 = analyze_number(360)
        self.assertEqual(res_360["digit_root"], 9)
        self.assertEqual(res_360["ju_index"], 5)
        self.assertEqual(res_360["branch"], "亥")

    def test_astronomy_dictionaries_and_ephemeris(self) -> None:
        from app.core.astronomy import (
            HEXAGRAMS_64,
            MANSIONS_28,
            SOLAR_TERMS_24,
            solve_solar_ephemeris,
        )

        self.assertEqual(len(SOLAR_TERMS_24), 24)
        self.assertEqual(len(MANSIONS_28), 28)
        self.assertEqual(len(HEXAGRAMS_64), 64)

        winter = solve_solar_ephemeris(270.0, lat_deg=36.0)
        self.assertAlmostEqual(winter["dec_deg"], -23.44, places=2)
        self.assertAlmostEqual(winter["noon_alt_deg"], 90.0 - 36.0 - 23.44, places=2)
        self.assertEqual(winter["term"]["name"], "冬至")

        summer = solve_solar_ephemeris(90.0, lat_deg=36.0)
        self.assertAlmostEqual(summer["dec_deg"], 23.44, places=2)
        self.assertGreater(summer["day_hours"], 14.0)


class TestBaziAndExportBridge(unittest.TestCase):
    """验证八字/日期推算及指定目录沙箱导出."""

    def test_export_ssc_and_landscape_to_custom_dir(self) -> None:
        from app.core.bazi_bridge import export_landscape_to_dir, export_ssc_to_dir

        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "custom_out"
            dt = datetime(2026, 6, 21, 12, 0, 0)
            ssc = export_ssc_to_dir(dt, "丙午 甲午", out_dir, lat_deg=36.0, lon_deg=112.45)
            self.assertTrue(ssc.exists())
            content = ssc.read_text(encoding="utf-8")
            self.assertIn("2026:06:21T12:00:00", content)

            from PIL import Image

            ini_path, png_path = export_landscape_to_dir(out_dir)
            self.assertTrue(ini_path.exists())
            self.assertTrue(png_path.exists())
            self.assertGreater(png_path.stat().st_size, 10000)
            with Image.open(png_path) as img:
                self.assertEqual(img.size, (4096, 2048))

    def test_export_12step_csv_and_markdown(self) -> None:
        from app.core.math_engine import export_analysis_report

        with tempfile.TemporaryDirectory(prefix="导出测试 沙箱_") as tmp:
            out_dir = Path(tmp) / "中文 目录"
            out_dir.mkdir(parents=True, exist_ok=True)

            csv_path = export_analysis_report(7, out_dir / "step12_7.csv", fmt="csv")
            self.assertTrue(csv_path.exists())
            csv_text = csv_path.read_text(encoding="utf-8-sig")
            lines = [ln for ln in csv_text.strip().splitlines() if ln.strip()]
            self.assertEqual(lines[0], "步序,数值,模12余数,地支,三道系统,众和归九")
            self.assertEqual(len(lines), 13)
            self.assertIn("第1步,7,7,午,赤道(天),7", lines[1])
            self.assertIn("第12步,84,12,亥,白道(万物),3", lines[12])

            md_path = export_analysis_report(7, out_dir / "step12_7.md", fmt="md")
            self.assertTrue(md_path.exists())
            md_text = md_path.read_text(encoding="utf-8")
            self.assertIn("# 易经数理秘笈 · 12 步数理推演报告（输入：7）", md_text)
            self.assertIn("地水师", md_text)
            self.assertIn("| 第 12 步 | 84 | 12 | 亥 | 白道(万物) | 3 |", md_text)

            with self.assertRaises(ValueError):
                export_analysis_report(7, out_dir / "bad.txt", fmt="txt")


if __name__ == "__main__":
    unittest.main()
