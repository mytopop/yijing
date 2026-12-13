"""纯原生 PySide6 主窗口框架：左侧功能导航 + 右侧多视图工作区."""

from __future__ import annotations

from typing import Any

from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QFrame,
    QHBoxLayout,
    QLabel,
    QMainWindow,
    QPushButton,
    QStackedWidget,
    QVBoxLayout,
    QWidget,
)

from app import __version__
from app.core.config import ConfigLoadResult, load_settings, save_settings
from app.ui.pages import (
    BaziExportPage,
    CelestialPage,
    DashboardPage,
    NumberPipelinePage,
    TaiyiZhoutianPage,
)
from app.ui.theme import build_stylesheet, get_palette


class YijingMainWindow(QMainWindow):
    """易经数理秘笈桌面主窗口."""

    def __init__(self, parent: Any = None) -> None:
        super().__init__(parent)
        self._load_res: ConfigLoadResult = load_settings()
        self._settings: dict[str, Any] = dict(self._load_res.data)
        self._theme: str = str(self._settings.get("theme", "day"))
        if self._theme not in ("day", "night"):
            self._theme = "day"

        self.setWindowTitle(f"易经数理秘笈 · 古天文与离散数理桌面端 v{__version__}")
        w = max(960, int(self._settings.get("window_width", 1320)))
        h = max(640, int(self._settings.get("window_height", 840)))
        self.resize(w, h)

        root_widget = QWidget()
        root_widget.setObjectName("RootContainer")
        self.setCentralWidget(root_widget)
        main_layout = QHBoxLayout(root_widget)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)

        # 左侧紧凑导航栏
        sidebar = QFrame()
        sidebar.setObjectName("Sidebar")
        sidebar.setFixedWidth(218)
        side_lay = QVBoxLayout(sidebar)
        side_lay.setContentsMargins(14, 18, 14, 16)
        side_lay.setSpacing(8)

        title_lbl = QLabel("易经数理秘笈")
        title_lbl.setObjectName("SidebarTitle")
        side_lay.addWidget(title_lbl)

        sub_lbl = QLabel("离散数理 · 浑天实测台")
        sub_lbl.setObjectName("SidebarSub")
        side_lay.addWidget(sub_lbl)
        side_lay.addSpacing(10)

        nav_items = [
            "总览工作台",
            "三维浑天仪观测",
            "太乙81宫与周天360",
            "12步数理推演",
            "八字导出与设置",
        ]
        self._nav_buttons: list[QPushButton] = []
        for idx, text in enumerate(nav_items):
            btn = QPushButton(text)
            btn.setProperty("nav", True)
            btn.setProperty("active", idx == 0)
            btn.setCursor(Qt.CursorShape.PointingHandCursor)
            btn.clicked.connect(lambda _=False, i=idx: self.switch_page(i))
            side_lay.addWidget(btn)
            self._nav_buttons.append(btn)

        side_lay.addStretch(1)

        self.site_badge = QLabel()
        self.site_badge.setObjectName("SidebarSub")
        self.site_badge.setWordWrap(True)
        side_lay.addWidget(self.site_badge)

        self.theme_btn = QPushButton()
        self.theme_btn.setProperty("secondary", True)
        self.theme_btn.setCursor(Qt.CursorShape.PointingHandCursor)
        self.theme_btn.clicked.connect(self.toggle_theme)
        side_lay.addWidget(self.theme_btn)

        ver_lbl = QLabel(f"离线便携版 v{__version__}")
        ver_lbl.setObjectName("SidebarSub")
        side_lay.addWidget(ver_lbl)
        main_layout.addWidget(sidebar)

        # 右侧主工作区（含损坏配置保护提示横幅）
        right_wrap = QWidget()
        right_lay = QVBoxLayout(right_wrap)
        right_lay.setContentsMargins(0, 0, 0, 0)
        right_lay.setSpacing(0)

        if self._load_res.status == "unknown":
            warn_banner = QLabel(
                f"警告: 原配置文件读取异常 ({self._load_res.error})。"
                f"系统已备份至 {self._load_res.backup_path}，并保留原文件未做覆写；当前以默认参数运行。"
            )
            warn_banner.setWordWrap(True)
            warn_banner.setStyleSheet(
                "background-color: #7F1D1D; color: #FEE2E2; padding: 8px 14px; font-weight: bold;"
            )
            right_lay.addWidget(warn_banner)

        self.stack = QStackedWidget()
        self.dashboard_page = DashboardPage(self._settings)
        self.celestial_page: CelestialPage | None = None
        self.taiyi_page: TaiyiZhoutianPage | None = None
        self.pipeline_page: NumberPipelinePage | None = None
        self.bazi_page: BaziExportPage | None = None

        self.stack.addWidget(self.dashboard_page)
        # 其余 4 页先放置轻量占位容器，首次点击切换时再懒加载构造，缩短冷启动时间
        for _ in range(4):
            self.stack.addWidget(QWidget())
        right_lay.addWidget(self.stack, 1)
        main_layout.addWidget(right_wrap, 1)

        # 跨页面联动信号
        self.dashboard_page.navigate_requested.connect(self.switch_page)

        self._apply_theme()
        self._refresh_site_badge()

    def _ensure_page(self, index: int) -> None:
        if index == 1 and self.celestial_page is None:
            page = CelestialPage(self._settings)
            page.latitude_changed.connect(self._on_quick_lat_changed)
            self._replace_stack_widget(1, page)
            self.celestial_page = page
        elif index == 2 and self.taiyi_page is None:
            page = TaiyiZhoutianPage()
            self._replace_stack_widget(2, page)
            self.taiyi_page = page
        elif index == 3 and self.pipeline_page is None:
            page = NumberPipelinePage()
            page.history_updated.connect(self._on_history_updated)
            page.set_theme(self._theme)
            self._replace_stack_widget(3, page)
            self.pipeline_page = page
        elif index == 4 and self.bazi_page is None:
            page = BaziExportPage(self._settings)
            page.settings_saved.connect(self._on_settings_saved)
            self._replace_stack_widget(4, page)
            self.bazi_page = page

    def _replace_stack_widget(self, index: int, new_widget: QWidget) -> None:
        old = self.stack.widget(index)
        self.stack.insertWidget(index, new_widget)
        self.stack.removeWidget(old)
        old.deleteLater()

    def switch_page(self, index: int) -> None:
        if 0 <= index < self.stack.count():
            self._ensure_page(index)
            self.stack.setCurrentIndex(index)
            for i, btn in enumerate(self._nav_buttons):
                btn.setProperty("active", i == index)
                btn.style().unpolish(btn)
                btn.style().polish(btn)

    def toggle_theme(self) -> None:
        self._theme = "night" if self._theme == "day" else "day"
        self._settings["theme"] = self._theme
        self._apply_theme()
        if self._load_res.status != "unknown":
            save_settings({"theme": self._theme})

    def _apply_theme(self) -> None:
        self.setStyleSheet(build_stylesheet(self._theme))
        pal = get_palette(self._theme)
        next_label = "切换为夜观深色" if self._theme == "day" else "切换为日读暖玉"
        self.theme_btn.setText(f"{next_label}\n({pal['name']})")
        if self.pipeline_page is not None:
            self.pipeline_page.set_theme(self._theme)

    def _refresh_site_badge(self) -> None:
        lat = float(self._settings.get("latitude", 36.0))
        lon = float(self._settings.get("longitude", 112.45))
        self.site_badge.setText(f"当前观星台:\n{lat:.2f}°N, {lon:.2f}°E")

    def _on_quick_lat_changed(self, lat_deg: float) -> None:
        self._settings["latitude"] = round(lat_deg, 4)
        self.dashboard_page.apply_settings(self._settings)
        if self.bazi_page is not None:
            self.bazi_page.apply_settings(self._settings)
        self._refresh_site_badge()

    def _on_settings_saved(self, updated: dict[str, Any]) -> None:
        self._settings.update(updated)
        save_settings(updated)
        self._load_res = load_settings()
        self.dashboard_page.apply_settings(self._settings)
        if self.celestial_page is not None:
            self.celestial_page.apply_settings(self._settings)
        self._refresh_site_badge()

    def _on_history_updated(self) -> None:
        latest = load_settings()
        self._settings["history"] = latest.data.get("history", [])
        if self.bazi_page is not None:
            self.bazi_page.refresh_history(self._settings["history"])

    def closeEvent(self, event: Any) -> None:
        if self._load_res.status != "unknown":
            save_settings(
                {
                    "window_width": self.width(),
                    "window_height": self.height(),
                    "theme": self._theme,
                }
            )
        super().closeEvent(event)
