"""PySide6 原生桌面窗口离屏冒烟测试（验证纯原生无 WebView、5 页切换、主题持久化与损坏配置保护）."""

from __future__ import annotations

import json
import os
from pathlib import Path
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

os.environ.setdefault("QT_QPA_PLATFORM", "offscreen")

try:
    from PySide6.QtGui import QSurfaceFormat
    from PySide6.QtWidgets import QApplication
    HAS_PYSIDE6 = True
except Exception:
    HAS_PYSIDE6 = False


@unittest.skipUnless(HAS_PYSIDE6, "当前 Python 环境未安装 PySide6-Essentials，跳过离屏 GUI 冒烟测试")
class TestDesktopUISmoke(unittest.TestCase):
    """验证原生桌面端无头启动与关键用户流程."""

    @classmethod
    def setUpClass(cls) -> None:
        fmt = QSurfaceFormat()
        fmt.setProfile(QSurfaceFormat.OpenGLContextProfile.CompatibilityProfile)
        QSurfaceFormat.setDefaultFormat(fmt)
        cls._app = QApplication.instance() or QApplication([])

    def test_main_window_pages_theme_persistence_and_no_webview(self) -> None:
        from app.ui.main_window import YijingMainWindow

        with tempfile.TemporaryDirectory() as tmp:
            os.environ["YIJING_DATA_DIR"] = tmp
            try:
                settings_file = Path(tmp) / "settings.json"
                settings_file.write_text(
                    json.dumps({"latitude": 34.26, "longitude": 108.94, "theme": "day"}, ensure_ascii=False),
                    encoding="utf-8",
                )

                win = YijingMainWindow()
                for page_idx in range(5):
                    win.switch_page(page_idx)
                    self.assertEqual(win.stack.currentIndex(), page_idx)

                # 切换夜观主题并持久化，同时不得覆盖用户自定义经纬度
                win.toggle_theme()
                saved = json.loads(settings_file.read_text(encoding="utf-8"))
                self.assertEqual(saved["theme"], "night")
                self.assertEqual(saved["latitude"], 34.26)
                self.assertEqual(saved["longitude"], 108.94)

                # 验证未使用任何 WebView/WebEngine 内核
                loaded_mods = list(sys.modules.keys())
                self.assertFalse(any("WebEngine" in m for m in loaded_mods))
                win.close()
            finally:
                os.environ.pop("YIJING_DATA_DIR", None)

    def test_main_window_corrupt_config_does_not_overwrite(self) -> None:
        from app.ui.main_window import YijingMainWindow

        with tempfile.TemporaryDirectory() as tmp:
            os.environ["YIJING_DATA_DIR"] = tmp
            try:
                settings_file = Path(tmp) / "settings.json"
                raw = "{not-valid-json"
                settings_file.write_text(raw, encoding="utf-8")

                win = YijingMainWindow()
                win.toggle_theme()
                win.close()

                self.assertEqual(settings_file.read_text(encoding="utf-8"), raw)
            finally:
                os.environ.pop("YIJING_DATA_DIR", None)

    def test_pipeline_page_export_csv_and_md_buttons(self) -> None:
        from unittest.mock import patch
        from app.ui.main_window import YijingMainWindow

        with tempfile.TemporaryDirectory() as tmp:
            os.environ["YIJING_DATA_DIR"] = tmp
            try:
                win = YijingMainWindow()
                win.switch_page(3)
                page = win.pipeline_page
                assert page is not None
                page.num_spin.setValue(45)

                csv_target = Path(tmp) / "export_45.csv"
                md_target = Path(tmp) / "export_45.md"

                with patch("app.ui.pages.QFileDialog.getSaveFileName", return_value=(str(csv_target), "")), \
                     patch("app.ui.pages.QMessageBox.information"):
                    page.btn_export_csv.click()
                self.assertTrue(csv_target.exists())
                self.assertIn("第12步,540", csv_target.read_text(encoding="utf-8-sig"))

                with patch("app.ui.pages.QFileDialog.getSaveFileName", return_value=(str(md_target), "")), \
                     patch("app.ui.pages.QMessageBox.information"):
                    page.btn_export_md.click()
                self.assertTrue(md_target.exists())
                self.assertIn("泽地萃", md_target.read_text(encoding="utf-8"))
                win.close()
            finally:
                os.environ.pop("YIJING_DATA_DIR", None)


if __name__ == "__main__":
    unittest.main()
