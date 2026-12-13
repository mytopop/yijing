"""原生桌面端五大核心功能页面与自绘矢量星图组件."""

from __future__ import annotations

import math
from pathlib import Path
from typing import Any, Callable

from PySide6.QtCore import Qt, QTimer, Signal
from PySide6.QtGui import QColor, QFont, QPainter, QPen, QBrush
from PySide6.QtWidgets import (
    QCheckBox,
    QDoubleSpinBox,
    QFileDialog,
    QFrame,
    QGridLayout,
    QHBoxLayout,
    QHeaderView,
    QLabel,
    QLineEdit,
    QListWidget,
    QListWidgetItem,
    QMessageBox,
    QPushButton,
    QScrollArea,
    QSlider,
    QSpinBox,
    QSplitter,
    QTableWidget,
    QTableWidgetItem,
    QTextEdit,
    QVBoxLayout,
    QWidget,
)

from app.core.astronomy import HEXAGRAMS_64, MANSIONS_28, solve_solar_ephemeris
from app.core.bazi_bridge import (
    export_landscape_to_dir,
    export_ssc_to_dir,
    lookup_bazi_datetimes,
)
from app.core.config import append_history, get_data_dir
from app.core.math_engine import (
    EARTHLY_BRANCHES,
    LUOSHU_PALACES_EXACT,
    TAIYI_81_SUB_LABELS,
    ZHOUTIAN_360_PALACES,
    analyze_number,
    export_analysis_report,
    get_palace_matrix_rows,
    mod12_branch_index,
)
from app.ui.celestial_gl import CelestialGLWidget


def _make_card(title: str, subtitle: str = "") -> tuple[QFrame, QVBoxLayout]:
    """创建统一风格边框卡片容器."""
    card = QFrame()
    card.setProperty("card", True)
    layout = QVBoxLayout(card)
    layout.setContentsMargins(14, 12, 14, 12)
    layout.setSpacing(8)
    head = QLabel(title)
    head.setProperty("heading", True)
    layout.addWidget(head)
    if subtitle:
        sub = QLabel(subtitle)
        sub.setProperty("muted", True)
        sub.setWordWrap(True)
        layout.addWidget(sub)
    return card, layout


class BranchPolygonWidget(QWidget):
    """原生 QPainter 绘制的十二地支与 12 步跳步轨迹多边形星图."""

    def __init__(self, parent: Any = None) -> None:
        super().__init__(parent)
        self.setMinimumSize(280, 280)
        self._analysis: dict[str, Any] = analyze_number(7)
        self._theme = "day"

    def set_data(self, analysis: dict[str, Any], theme: str = "day") -> None:
        self._analysis = analysis
        self._theme = theme
        self.update()

    def paintEvent(self, event: Any) -> None:
        painter = QPainter(self)
        painter.setRenderHint(QPainter.RenderHint.Antialiasing)
        w = self.width()
        h = self.height()
        cx, cy = w / 2.0, h / 2.0
        radius = min(w, h) * 0.36

        is_night = self._theme == "night"
        bg_col = QColor("#0F1E2A") if is_night else QColor("#FCF9F2")
        ring_col = QColor("#334155") if is_night else QColor("#C4B59B")
        text_col = QColor("#E2E8F0") if is_night else QColor("#1E293B")
        painter.fillRect(self.rect(), bg_col)

        painter.setPen(QPen(ring_col, 1.5))
        painter.drawEllipse(int(cx - radius), int(cy - radius), int(radius * 2), int(radius * 2))

        # 12 地支点位
        points: list[tuple[float, float]] = []
        painter.setFont(QFont("SimSun", 10, QFont.Weight.Bold))
        for i, b in enumerate(EARTHLY_BRANCHES):
            ang = math.radians(90.0 - i * 30.0)
            px = cx + radius * math.cos(ang)
            py = cy - radius * math.sin(ang)
            points.append((px, py))

            dot_col = QColor(b["color"])
            painter.setBrush(QBrush(dot_col))
            painter.setPen(Qt.PenStyle.NoPen)
            painter.drawEllipse(int(px - 4), int(py - 4), 8, 8)

            lx = cx + (radius + 22) * math.cos(ang)
            ly = cy - (radius + 22) * math.sin(ang)
            painter.setPen(dot_col)
            painter.drawText(int(lx - 14), int(ly - 8), 28, 16, Qt.AlignmentFlag.AlignCenter, b["name"])

        # 绘制 12 步跳步轨迹多边形
        steps = self._analysis["steps_12"]
        poly_col = QColor(self._analysis["color"])
        painter.setPen(QPen(poly_col, 2.2))
        inner_r = radius * 0.82
        step_pts: list[tuple[float, float]] = []
        for s in steps:
            idx = s["branch_idx"]
            ang = math.radians(90.0 - idx * 30.0)
            step_pts.append((cx + inner_r * math.cos(ang), cy - inner_r * math.sin(ang)))

        for i in range(len(step_pts)):
            x1, y1 = step_pts[i]
            x2, y2 = step_pts[(i + 1) % len(step_pts)]
            painter.drawLine(int(x1), int(y1), int(x2), int(y2))

        # 高亮第 1 步起点圆环
        if step_pts:
            sx, sy = step_pts[0]
            painter.setBrush(QBrush(bg_col))
            painter.setPen(QPen(poly_col, 2.5))
            painter.drawEllipse(int(sx - 6), int(sy - 6), 12, 12)

        # 中心标示输入数字与形态（增加半透明底衬避免星图线穿透文字）
        center_bg = QColor(15, 30, 42, 225) if is_night else QColor(252, 249, 242, 230)
        painter.setBrush(QBrush(center_bg))
        painter.setPen(QPen(ring_col, 1.0))
        painter.drawRoundedRect(int(cx - 84), int(cy - 24), 168, 52, 8, 8)
        painter.setPen(text_col)
        painter.setFont(QFont("Times New Roman", 18, QFont.Weight.Bold))
        painter.drawText(int(cx - 50), int(cy - 20), 100, 24, Qt.AlignmentFlag.AlignCenter, str(self._analysis["input"]))
        painter.setFont(QFont("SimSun", 10))
        painter.drawText(int(cx - 82), int(cy + 6), 164, 20, Qt.AlignmentFlag.AlignCenter, self._analysis["shape_name"])
        painter.end()


class DashboardPage(QWidget):
    """总览工作台：三栏联动展示 3D 浑天仪、太乙九宫与快速数理推演."""

    navigate_requested = Signal(int)

    def __init__(self, settings: dict[str, Any], parent: Any = None) -> None:
        super().__init__(parent)
        self._settings = settings
        root = QHBoxLayout(self)
        root.setContentsMargins(12, 12, 12, 12)
        root.setSpacing(12)

        # 左半大栏：3D 浑天仪预览 + 节气滑轨 + 实时天文摘要
        left_card, left_lay = _make_card("标准天球浑天仪总览", "可鼠标左键拖拽旋转 360 度，滚轮缩放视角；拖动滑轨联动二十四节气。")
        self._gl_container = QFrame()
        self._gl_container.setMinimumSize(360, 320)
        self._gl_container.setStyleSheet("background-color: #071922; border-radius: 6px;")
        self._gl_layout = QVBoxLayout(self._gl_container)
        self._gl_layout.setContentsMargins(0, 0, 0, 0)
        self._gl_placeholder = QLabel("正在初始化三维浑天仪引擎...")
        self._gl_placeholder.setAlignment(Qt.AlignmentFlag.AlignCenter)
        self._gl_placeholder.setStyleSheet("color: #94A3B8; background-color: #071922;")
        self._gl_layout.addWidget(self._gl_placeholder)
        self.gl_view: CelestialGLWidget | None = None
        left_lay.addWidget(self._gl_container, 1)
        QTimer.singleShot(15, self.ensure_gl)

        slider_row = QHBoxLayout()
        slider_row.addWidget(QLabel("太阳黄经:"))
        self.lon_slider = QSlider(Qt.Orientation.Horizontal)
        self.lon_slider.setRange(0, 359)
        self.lon_slider.setValue(0)
        self.lon_slider.valueChanged.connect(self._on_solar_changed)
        slider_row.addWidget(self.lon_slider, 1)
        self.lon_label = QLabel("0° · 春分")
        self.lon_label.setMinimumWidth(90)
        slider_row.addWidget(self.lon_label)
        btn_full_3d = QPushButton("全屏观测")
        btn_full_3d.setProperty("secondary", True)
        btn_full_3d.clicked.connect(lambda: self.navigate_requested.emit(1))
        slider_row.addWidget(btn_full_3d)
        left_lay.addLayout(slider_row)

        self.ephem_summary = QLabel()
        self.ephem_summary.setWordWrap(True)
        left_lay.addWidget(self.ephem_summary)
        root.addWidget(left_card, 3)

        # 右侧上下双栏：右上九宫速览，右下快速推演
        right_col = QVBoxLayout()
        right_col.setSpacing(12)

        palace_card, palace_lay = _make_card("太乙洛书九宫速览", "点击任意宫格查看对应周天 360 度气数大表。")
        grid = QGridLayout()
        grid.setSpacing(6)
        self._palace_buttons: list[QPushButton] = []
        for idx, p in enumerate(LUOSHU_PALACES_EXACT):
            btn = QPushButton(f"{p['name'].split(' ')[0]}\n(基数 {p['num']})")
            btn.setProperty("secondary", True)
            btn.setMinimumHeight(52)
            btn.clicked.connect(lambda _=False, pnum=p["num"]: self.navigate_requested.emit(2))
            grid.addWidget(btn, idx // 3, idx % 3)
            self._palace_buttons.append(btn)
        palace_lay.addLayout(grid)
        right_col.addWidget(palace_card)

        quick_card, quick_lay = _make_card("快速数理推演", "输入正整数即时演算模 12 方位、众和归九与太乙矩次。")
        in_row = QHBoxLayout()
        self.quick_spin = QSpinBox()
        self.quick_spin.setRange(1, 999999)
        self.quick_spin.setValue(45)
        self.quick_spin.valueChanged.connect(self._on_quick_num)
        in_row.addWidget(QLabel("数理输入:"))
        in_row.addWidget(self.quick_spin, 1)
        btn_pipe = QPushButton("展开 12 步星图")
        btn_pipe.setProperty("primary", True)
        btn_pipe.clicked.connect(lambda: self.navigate_requested.emit(3))
        in_row.addWidget(btn_pipe)
        quick_lay.addLayout(in_row)

        self.quick_result = QLabel()
        self.quick_result.setWordWrap(True)
        quick_lay.addWidget(self.quick_result)
        quick_lay.addStretch(1)
        right_col.addWidget(quick_card, 1)

        root.addLayout(right_col, 2)
        self._on_solar_changed(0)
        self._on_quick_num(45)

    def ensure_gl(self) -> CelestialGLWidget:
        """主窗口首帧呈现后挂载 3D OpenGL 画布，避免同步显卡初始化拖慢冷启动."""
        if self.gl_view is None:
            glw = CelestialGLWidget()
            glw.set_latitude(float(self._settings.get("latitude", 36.0)))
            glw.set_solar_lon(self.lon_slider.value())
            self._gl_layout.removeWidget(self._gl_placeholder)
            self._gl_placeholder.deleteLater()
            self._gl_layout.addWidget(glw)
            self.gl_view = glw
        return self.gl_view

    def apply_settings(self, settings: dict[str, Any]) -> None:
        self._settings = settings
        if self.gl_view is not None:
            self.gl_view.set_latitude(float(settings.get("latitude", 36.0)))
        self._on_solar_changed(self.lon_slider.value())

    def _on_solar_changed(self, deg: int) -> None:
        if self.gl_view is not None:
            self.gl_view.set_solar_lon(deg)
        lat = float(self._settings.get("latitude", 36.0))
        info = solve_solar_ephemeris(deg, lat_deg=lat)
        term = info["term"]
        self.lon_label.setText(f"{deg}° · {term['name']}")
        self.ephem_summary.setText(
            f"赤经 RA: {info['ra_hms']} ({info['ra_deg']}°)  |  "
            f"赤纬 Dec: {info['dec_deg']:+.2f}°  |  "
            f"正午高度: {info['noon_alt_deg']:.2f}°  |  "
            f"昼长: {info['day_hours']:.2f}h  |  "
            f"圭表影长: {info['shadow_chi']:.2f} 尺\n"
            f"节气卦气: {term['name']} ({term['season']}) -> 第 {term['hexNum']} 卦 [{info['hex'].get('fullName', '')}] · {term['palaceName']}"
        )

    def _on_quick_num(self, val: int) -> None:
        res = analyze_number(val)
        hx = HEXAGRAMS_64.get(res["hex_id"], {})
        self.quick_result.setText(
            f"模 12 落位: {res['branch']}位 (余 {res['rem12']}) -> {res['system']}\n"
            f"众和归九: {res['digit_root']}  |  {res['palace_name']}\n"
            f"太乙定位: 第 {res['ju_index']} 矩 · 矩内第 {res['in_ju_pos']} 位 {res['in_ju_label']}\n"
            f"对应周易: 第 {res['hex_id']} 卦 {hx.get('symbol', '')} {hx.get('fullName', '')}\n"
            f"12 步几何: {res['shape_name']}"
        )


class CelestialPage(QWidget):
    """独立 3D 浑天仪全景观测与双轨天文解算工作区."""

    latitude_changed = Signal(float)

    def __init__(self, settings: dict[str, Any], parent: Any = None) -> None:
        super().__init__(parent)
        self._settings = settings
        root = QHBoxLayout(self)
        root.setContentsMargins(12, 12, 12, 12)
        root.setSpacing(12)

        # 左区：3D 画布 + 顶底控制条
        left_card, left_lay = _make_card("三维浑天仪与标准天球架构", "朱砂红为天赤道（子午卯酉），赤金为黄道（24节气），天青为白道地平圈。")
        ctrl_bar = QHBoxLayout()
        layer_defs = [
            ("horizon", "白道地平"),
            ("equator", "天赤道圈"),
            ("ecliptic", "黄道圈"),
            ("meridian", "子午/卯酉"),
            ("axis", "天轴极星"),
            ("mansions", "二十八宿"),
            ("labels", "文字标牌"),
        ]
        for key, label in layer_defs:
            cb = QCheckBox(label)
            cb.setChecked(True)
            cb.toggled.connect(lambda checked, k=key: self.gl_view.set_layer_visible(k, checked))
            ctrl_bar.addWidget(cb)
        ctrl_bar.addStretch(1)
        btn_reset = QPushButton("重置视角")
        btn_reset.setProperty("secondary", True)
        btn_reset.clicked.connect(lambda: self.gl_view.reset_view())
        ctrl_bar.addWidget(btn_reset)
        left_lay.addLayout(ctrl_bar)

        self.gl_view = CelestialGLWidget()
        self.gl_view.set_latitude(float(settings.get("latitude", 36.0)))
        left_lay.addWidget(self.gl_view, 1)

        term_bar = QHBoxLayout()
        term_bar.addWidget(QLabel("黄经滑轨:"))
        self.lon_slider = QSlider(Qt.Orientation.Horizontal)
        self.lon_slider.setRange(0, 359)
        self.lon_slider.valueChanged.connect(self._update_ephem)
        term_bar.addWidget(self.lon_slider, 1)
        for deg, title in [(0, "春分 0°"), (90, "夏至 90°"), (180, "秋分 180°"), (270, "冬至 270°")]:
            b = QPushButton(title)
            b.setProperty("secondary", True)
            b.clicked.connect(lambda _=False, d=deg: self.lon_slider.setValue(d))
            term_bar.addWidget(b)
        left_lay.addLayout(term_bar)
        root.addWidget(left_card, 3)

        # 右区：观测参数微调 + 实时双轨解算表 + 28 宿一览
        right_card, right_lay = _make_card("实时双轨天文与卦气解算")
        lat_row = QHBoxLayout()
        lat_row.addWidget(QLabel("观测纬度 (°N):"))
        self.lat_spin = QDoubleSpinBox()
        self.lat_spin.setRange(-89.0, 89.0)
        self.lat_spin.setDecimals(2)
        self.lat_spin.setValue(float(settings.get("latitude", 36.0)))
        self.lat_spin.valueChanged.connect(self._on_lat_spin)
        lat_row.addWidget(self.lat_spin)
        right_lay.addLayout(lat_row)

        self.detail_box = QTextEdit()
        self.detail_box.setReadOnly(True)
        self.detail_box.setMinimumHeight(230)
        right_lay.addWidget(self.detail_box)

        right_lay.addWidget(QLabel("二十八星宿距星对照（赤道基准带）:"))
        self.mansion_table = QTableWidget(len(MANSIONS_28), 5)
        self.mansion_table.setHorizontalHeaderLabels(["宿", "四象", "距星", "赤经/赤纬", "分野"])
        self.mansion_table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)
        self.mansion_table.verticalHeader().setVisible(False)
        for row_i, m in enumerate(MANSIONS_28):
            self.mansion_table.setItem(row_i, 0, QTableWidgetItem(m["name"]))
            self.mansion_table.setItem(row_i, 1, QTableWidgetItem(m["beast"]))
            self.mansion_table.setItem(row_i, 2, QTableWidgetItem(m["star"]))
            self.mansion_table.setItem(row_i, 3, QTableWidgetItem(f"{m['ra']:.1f}° / {m['dec']:+.1f}°"))
            self.mansion_table.setItem(row_i, 4, QTableWidgetItem(f"{m['branch']} · {m['fenye']}"))
        right_lay.addWidget(self.mansion_table, 1)
        root.addWidget(right_card, 2)

        self._update_ephem(0)

    def apply_settings(self, settings: dict[str, Any]) -> None:
        self._settings = settings
        lat = float(settings.get("latitude", 36.0))
        self.lat_spin.blockSignals(True)
        self.lat_spin.setValue(lat)
        self.lat_spin.blockSignals(False)
        self.gl_view.set_latitude(lat)
        self._update_ephem(self.lon_slider.value())

    def _on_lat_spin(self, val: float) -> None:
        self.gl_view.set_latitude(val)
        self._update_ephem(self.lon_slider.value())
        self.latitude_changed.emit(val)

    def _update_ephem(self, deg: int) -> None:
        self.gl_view.set_solar_lon(deg)
        info = solve_solar_ephemeris(deg, lat_deg=self.lat_spin.value())
        t = info["term"]
        hx = info["hex"]
        b = info["branch"]
        self.detail_box.setPlainText(
            f"【节气定位】{t['name']} ({t['season']})\n"
            f"太阳黄经: {info['lambda_deg']:.2f}°  |  所在月建地支: {b['name']}位 ({b['system']})\n"
            f"【天文球面解算】\n"
            f"  赤经 RA: {info['ra_hms']} ({info['ra_deg']:.2f}°)\n"
            f"  赤纬 Dec: {info['dec_deg']:+.2f}°  |  北极距: {info['polar_dist_deg']:.2f}°\n"
            f"  正午太阳高度: {info['noon_alt_deg']:.2f}°  |  八尺圭表影长: {info['shadow_chi']:.2f} 尺\n"
            f"  白昼时长: {info['day_hours']:.2f} 小时  |  黑夜时长: {info['night_hours']:.2f} 小时\n"
            f"【太乙与卦气】\n"
            f"  象限进度: {t['quadrant']} ({t['juDesc']})\n"
            f"  落宫归九: {t['palaceName']} · 归九 {t['gui9']}\n"
            f"  对应周易: 第 {t['hexNum']} 卦 {hx.get('symbol', '')} {hx.get('fullName', '')}\n"
            f"  释义: {t['note']}"
        )


class TaiyiZhoutianPage(QWidget):
    """太乙九宫 81 宫矩阵（1~N 矩跃迁）与周天 360 度气数大表联合视图."""

    def __init__(self, parent: Any = None) -> None:
        super().__init__(parent)
        root = QHBoxLayout(self)
        root.setContentsMargins(12, 12, 12, 12)
        root.setSpacing(12)

        # 左：81 宫大阵 + 矩跃迁控制
        left_card, left_lay = _make_card("太乙九宫八十一数大阵", "红框=赤道(天 1/4/7)，金框=黄道(地 2/5/8)，蓝框=白道(万物 3/6/9)。点击格子联动周天大表。")
        ju_row = QHBoxLayout()
        ju_row.addWidget(QLabel("太乙矩跃迁 (1~10 矩):"))
        self.ju_spin = QSpinBox()
        self.ju_spin.setRange(1, 10)
        self.ju_spin.setValue(1)
        self.ju_spin.valueChanged.connect(self._refresh_matrix)
        ju_row.addWidget(self.ju_spin)
        self.ju_range_lbl = QLabel("当前范围: 1 ~ 81")
        ju_row.addWidget(self.ju_range_lbl)
        ju_row.addStretch(1)
        left_lay.addLayout(ju_row)

        outer_grid = QGridLayout()
        outer_grid.setSpacing(8)
        self._cell_buttons: list[tuple[QPushButton, int, int]] = []  # (btn, palace_num, base_val)
        for p_idx, palace in enumerate(LUOSHU_PALACES_EXACT):
            box = QFrame()
            box.setProperty("card", True)
            box_lay = QVBoxLayout(box)
            box_lay.setContentsMargins(6, 6, 6, 6)
            box_lay.setSpacing(4)
            p_title = QLabel(palace["name"])
            p_title.setAlignment(Qt.AlignmentFlag.AlignCenter)
            p_title.setProperty("subheading", True)
            box_lay.addWidget(p_title)

            sub_grid = QGridLayout()
            sub_grid.setSpacing(3)
            for c_idx, base_num in enumerate(palace["numbers"]):
                btn = QPushButton()
                btn.setMinimumSize(56, 38)
                btn.clicked.connect(lambda _=False, pnum=palace["num"], bval=base_num: self._on_cell_clicked(pnum, bval))
                sub_grid.addWidget(btn, c_idx // 3, c_idx % 3)
                self._cell_buttons.append((btn, palace["num"], base_num))
            box_lay.addLayout(sub_grid)
            outer_grid.addWidget(box, p_idx // 3, p_idx % 3)
        left_lay.addLayout(outer_grid, 1)
        root.addWidget(left_card, 3)

        # 右：周天 360 度气数大表 + 单格解析
        right_card, right_lay = _make_card("周天 360 度九宫纵横进数大表")
        pal_row = QHBoxLayout()
        for pnum in [1, 4, 7, 2, 5, 8, 3, 6, 9]:
            pb = QPushButton(f"{pnum}宫")
            pb.setProperty("secondary", True)
            pb.clicked.connect(lambda _=False, pn=pnum: self._select_palace(pn))
            pal_row.addWidget(pb)
        right_lay.addLayout(pal_row)

        self.palace_desc = QLabel()
        self.palace_desc.setWordWrap(True)
        right_lay.addWidget(self.palace_desc)

        self.zhoutian_table = QTableWidget(9, 5)
        self.zhoutian_table.setHorizontalHeaderLabels(["行序", "实数", "格标", "纵横进数", "周天 / 象限"])
        hdr = self.zhoutian_table.horizontalHeader()
        hdr.setSectionResizeMode(QHeaderView.ResizeMode.ResizeToContents)
        hdr.setStretchLastSection(True)
        self.zhoutian_table.verticalHeader().setVisible(False)
        right_lay.addWidget(self.zhoutian_table, 1)

        self.cell_detail = QLabel("点击左侧任意宫格查看对应 64 卦与模 12 坐标详情。")
        self.cell_detail.setWordWrap(True)
        right_lay.addWidget(self.cell_detail)
        root.addWidget(right_card, 2)

        self._refresh_matrix(1)
        self._select_palace(1)

    def _refresh_matrix(self, ju: int) -> None:
        offset = (ju - 1) * 81
        self.ju_range_lbl.setText(f"第 {ju} 矩范围: {offset + 1} ~ {offset + 81}")
        for btn, _palace_num, base_val in self._cell_buttons:
            actual = base_val + offset
            sub = TAIYI_81_SUB_LABELS.get(base_val, "")
            b = EARTHLY_BRANCHES[mod12_branch_index(actual)]
            btn.setText(f"{actual}\n{sub} {b['name']}")
            btn.setStyleSheet(
                f"border: 1.5px solid {b['color']}; border-radius: 4px; padding: 2px; font-size: 11px;"
            )

    def _select_palace(self, palace_num: int) -> None:
        info = ZHOUTIAN_360_PALACES[palace_num]
        self.palace_desc.setText(f"[{info['name']} · {info['sys']}]\n{info['desc']}")
        rows = get_palace_matrix_rows(palace_num)
        for i, r in enumerate(rows):
            self.zhoutian_table.setItem(i, 0, QTableWidgetItem(f"第 {r['row']} 行"))
            self.zhoutian_table.setItem(i, 1, QTableWidgetItem(str(r["grid_num"])))
            self.zhoutian_table.setItem(i, 2, QTableWidgetItem(r["sub_label"]))
            self.zhoutian_table.setItem(i, 3, QTableWidgetItem(f"{r['zhoutian_deg']}°"))
            self.zhoutian_table.setItem(i, 4, QTableWidgetItem(f"{r['cycles_360']}周 / {r['quadrants_90']}象限"))

    def _on_cell_clicked(self, palace_num: int, base_val: int) -> None:
        self._select_palace(palace_num)
        offset = (self.ju_spin.value() - 1) * 81
        actual = base_val + offset
        res = analyze_number(actual)
        hx = HEXAGRAMS_64.get(res["hex_id"], {})
        self.cell_detail.setText(
            f"选中数字 {actual}（第 {res['ju_index']} 矩 · 矩内 {base_val} {TAIYI_81_SUB_LABELS.get(base_val, '')}）：\n"
            f"模 12 落位 {res['branch']}位 ({res['system']})  |  众和归九: {res['digit_root']}  |  "
            f"周易第 {res['hex_id']} 卦 {hx.get('symbol', '')} {hx.get('fullName', '')}"
        )


class NumberPipelinePage(QWidget):
    """任意正整数 12 步推演流水线与原生星图绘制页."""

    history_updated = Signal()

    def __init__(self, parent: Any = None) -> None:
        super().__init__(parent)
        self._theme = "day"
        root = QVBoxLayout(self)
        root.setContentsMargins(12, 12, 12, 12)
        root.setSpacing(12)

        top_card, top_lay = _make_card("任意正整数 12 步数理推演流水线", "输入正整数 k，即时演进 k, 2k, ..., 12k 模 12 轨迹与太乙归九定位。")
        bar = QHBoxLayout()
        bar.addWidget(QLabel("推演整数 k:"))
        self.num_spin = QSpinBox()
        self.num_spin.setRange(1, 999999)
        self.num_spin.setValue(7)
        self.num_spin.valueChanged.connect(self._recompute)
        bar.addWidget(self.num_spin)

        for preset in [3, 4, 5, 7, 45, 81, 324, 360]:
            b = QPushButton(str(preset))
            b.setProperty("secondary", True)
            b.clicked.connect(lambda _=False, p=preset: self.num_spin.setValue(p))
            bar.addWidget(b)

        bar.addStretch(1)
        self.btn_export_csv = QPushButton("导出 CSV")
        self.btn_export_csv.setProperty("secondary", True)
        self.btn_export_csv.clicked.connect(lambda: self._export_report("csv"))
        bar.addWidget(self.btn_export_csv)

        self.btn_export_md = QPushButton("导出 Markdown")
        self.btn_export_md.setProperty("secondary", True)
        self.btn_export_md.clicked.connect(lambda: self._export_report("md"))
        bar.addWidget(self.btn_export_md)

        btn_save = QPushButton("写入本地记录")
        btn_save.setProperty("primary", True)
        btn_save.clicked.connect(self._save_history)
        bar.addWidget(btn_save)
        top_lay.addLayout(bar)
        root.addWidget(top_card)

        body = QHBoxLayout()
        body.setSpacing(12)
        chart_card, chart_lay = _make_card("十二地支跳步星图")
        self.poly_widget = BranchPolygonWidget()
        chart_lay.addWidget(self.poly_widget, 1)
        self.summary_lbl = QLabel()
        self.summary_lbl.setWordWrap(True)
        chart_lay.addWidget(self.summary_lbl)
        body.addWidget(chart_card, 2)

        tbl_card, tbl_lay = _make_card("1~12 步跃迁明细表")
        self.step_table = QTableWidget(12, 6)
        self.step_table.setHorizontalHeaderLabels(["步序", "数值 k×n", "模12余数", "地支", "三道系统", "众和归九"])
        self.step_table.horizontalHeader().setSectionResizeMode(QHeaderView.ResizeMode.Stretch)
        self.step_table.verticalHeader().setVisible(False)
        tbl_lay.addWidget(self.step_table, 1)
        body.addWidget(tbl_card, 3)

        root.addLayout(body, 1)
        self._recompute(7)

    def set_theme(self, theme: str) -> None:
        self._theme = theme
        self._recompute(self.num_spin.value())

    def _recompute(self, val: int) -> None:
        res = analyze_number(val)
        self.poly_widget.set_data(res, self._theme)
        hx = HEXAGRAMS_64.get(res["hex_id"], {})
        self.summary_lbl.setText(
            f"基准定位: {res['branch']}位 (余 {res['rem12']}) · {res['system']}\n"
            f"太乙矩次: 第 {res['ju_index']} 矩第 {res['in_ju_pos']} 位 {res['in_ju_label']} · {res['palace_name']}\n"
            f"六十甲子规: 第 {res['gui_60']}  |  六十四卦: 第 {res['hex_id']} 卦 {hx.get('symbol', '')} {hx.get('fullName', '')}"
        )
        for i, st in enumerate(res["steps_12"]):
            self.step_table.setItem(i, 0, QTableWidgetItem(f"第 {st['step']} 步"))
            self.step_table.setItem(i, 1, QTableWidgetItem(str(st["value"])))
            self.step_table.setItem(i, 2, QTableWidgetItem(str(st["rem12"])))
            self.step_table.setItem(i, 3, QTableWidgetItem(st["branch"]))
            self.step_table.setItem(i, 4, QTableWidgetItem(st["system"]))
            self.step_table.setItem(i, 5, QTableWidgetItem(str(st["digit_root"])))

    def _save_history(self) -> None:
        val = self.num_spin.value()
        res = analyze_number(val)
        append_history(
            {
                "type": "number_12step",
                "input": val,
                "branch": res["branch"],
                "system": res["system"],
                "palace": res["palace_name"],
            }
        )
        self.history_updated.emit()
        QMessageBox.information(self, "记录已保存", f"已将数理推演 [{val} -> {res['branch']}位 / {res['system']}] 保存至便携 data/ 目录。")

    def _export_report(self, fmt: str) -> None:
        val = self.num_spin.value()
        ext, label, filt = (
            ("csv", "CSV 表格", "CSV 表格 (*.csv)")
            if fmt == "csv"
            else ("md", "Markdown 报告", "Markdown 报告 (*.md)")
        )
        default_file = str(get_data_dir() / f"yijing_12step_{val}.{ext}")
        chosen, _ = QFileDialog.getSaveFileName(self, f"导出{label}", default_file, filt)
        if not chosen:
            return
        try:
            saved_path = export_analysis_report(val, chosen, fmt)
        except Exception as exc:
            QMessageBox.critical(
                self,
                "导出失败",
                f"无法将{label}写入:\n{chosen}\n\n原因: {exc}\n请确认目标目录存在且具备写入权限。",
            )
            return
        QMessageBox.information(self, "导出成功", f"已将 12 步数理推演{label}导出至:\n{saved_path}")


class BaziExportPage(QWidget):
    """四柱八字反查、Stellarium 脚本/全天球地景导出与便携设置页."""

    settings_saved = Signal(dict)

    def __init__(self, settings: dict[str, Any], parent: Any = None) -> None:
        super().__init__(parent)
        self._settings = dict(settings)
        self._matched_dts: list[Any] = []
        self._bazi_label = ""

        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        container = QWidget()
        layout = QVBoxLayout(container)
        layout.setContentsMargins(12, 12, 12, 12)
        layout.setSpacing(12)

        # 1. 八字反查与导出卡
        bazi_card, bazi_lay = _make_card(
            "四柱八字时空反查与 Stellarium 脚本/地景导出",
            "反查 1901~2099 年匹配干支时刻；所有导出均写入您指定的输出目录，绝不静默覆盖全局配置。",
        )
        b_row = QHBoxLayout()
        self.bazi_edit = QLineEdit("丙午 己亥 丙戌 甲午")
        self.bazi_edit.setPlaceholderText("输入三柱或四柱八字及可选参考年份，例如：丙午 己亥 丙戌 甲午")
        b_row.addWidget(self.bazi_edit, 1)
        btn_lookup = QPushButton("反查匹配时刻")
        btn_lookup.setProperty("primary", True)
        btn_lookup.clicked.connect(self._on_lookup)
        b_row.addWidget(btn_lookup)
        bazi_lay.addLayout(b_row)

        self.bazi_status = QLabel("就绪：请输入干支后点击反查。")
        self.bazi_status.setWordWrap(True)
        bazi_lay.addWidget(self.bazi_status)

        self.match_list = QListWidget()
        self.match_list.setMaximumHeight(110)
        bazi_lay.addWidget(self.match_list)

        dir_row = QHBoxLayout()
        default_export = str(get_data_dir() / "stellarium_exports")
        self.export_dir_edit = QLineEdit(default_export)
        dir_row.addWidget(QLabel("导出目录:"))
        dir_row.addWidget(self.export_dir_edit, 1)
        btn_browse = QPushButton("选择目录...")
        btn_browse.setProperty("secondary", True)
        btn_browse.clicked.connect(self._on_pick_dir)
        dir_row.addWidget(btn_browse)
        bazi_lay.addLayout(dir_row)

        exp_row = QHBoxLayout()
        btn_ssc = QPushButton("导出 bazi_warp.ssc 穿梭脚本")
        btn_ssc.setProperty("secondary", True)
        btn_ssc.clicked.connect(self._on_export_ssc)
        exp_row.addWidget(btn_ssc)

        btn_land = QPushButton("导出太乙九宫全天球地景包 (4096x2048)")
        btn_land.setProperty("secondary", True)
        btn_land.clicked.connect(self._on_export_landscape)
        exp_row.addWidget(btn_land)
        exp_row.addStretch(1)
        bazi_lay.addLayout(exp_row)
        layout.addWidget(bazi_card)

        # 2. 便携参数与偏好设置卡
        pref_card, pref_lay = _make_card(
            "便携参数与观测点设置",
            f"当前便携数据目录: {get_data_dir()}（仅在点击“保存配置”后写入 settings.json，绝不覆盖未修改项）。",
        )
        form = QGridLayout()
        form.addWidget(QLabel("观测地名称:"), 0, 0)
        self.loc_name_edit = QLineEdit(str(settings.get("location_name", "河南洛阳 (36.00N, 112.45E)")))
        form.addWidget(self.loc_name_edit, 0, 1, 1, 3)

        form.addWidget(QLabel("观测纬度 (°N):"), 1, 0)
        self.lat_spin = QDoubleSpinBox()
        self.lat_spin.setRange(-89.0, 89.0)
        self.lat_spin.setDecimals(4)
        self.lat_spin.setValue(float(settings.get("latitude", 36.0)))
        form.addWidget(self.lat_spin, 1, 1)

        form.addWidget(QLabel("观测经度 (°E):"), 1, 2)
        self.lon_spin = QDoubleSpinBox()
        self.lon_spin.setRange(-180.0, 180.0)
        self.lon_spin.setDecimals(4)
        self.lon_spin.setValue(float(settings.get("longitude", 112.45)))
        form.addWidget(self.lon_spin, 1, 3)
        pref_lay.addLayout(form)

        save_row = QHBoxLayout()
        btn_save_pref = QPushButton("保存配置到便携 data/ 目录")
        btn_save_pref.setProperty("primary", True)
        btn_save_pref.clicked.connect(self._on_save_prefs)
        save_row.addWidget(btn_save_pref)
        save_row.addStretch(1)
        pref_lay.addLayout(save_row)
        layout.addWidget(pref_card)

        # 3. 本地历史记录卡
        hist_card, hist_lay = _make_card("近期本地推演记录")
        self.hist_list = QListWidget()
        self.hist_list.setMaximumHeight(140)
        hist_lay.addWidget(self.hist_list)
        layout.addWidget(hist_card)

        layout.addStretch(1)
        scroll.setWidget(container)
        outer = QVBoxLayout(self)
        outer.setContentsMargins(0, 0, 0, 0)
        outer.addWidget(scroll)

        self.refresh_history(settings.get("history", []))

    def apply_settings(self, settings: dict[str, Any]) -> None:
        self._settings = dict(settings)
        self.loc_name_edit.setText(str(settings.get("location_name", "")))
        self.lat_spin.setValue(float(settings.get("latitude", 36.0)))
        self.lon_spin.setValue(float(settings.get("longitude", 112.45)))
        self.refresh_history(settings.get("history", []))

    def refresh_history(self, history: list[dict[str, Any]]) -> None:
        self.hist_list.clear()
        if not history:
            self.hist_list.addItem("暂无推演历史记录。")
            return
        for item in history:
            text = f"[{item.get('type', 'record')}] 输入={item.get('input', '')} | {item.get('branch', '')} | {item.get('system', '')} | {item.get('palace', '')}"
            self.hist_list.addItem(text)

    def _on_lookup(self) -> None:
        res = lookup_bazi_datetimes(self.bazi_edit.text().strip())
        self.bazi_status.setText(res["message"])
        self.match_list.clear()
        self._matched_dts = res["matches"]
        self._bazi_label = res["bazi_label"]
        for dt in self._matched_dts:
            self.match_list.addItem(QListWidgetItem(dt.strftime("%Y-%m-%d %H:%M:%S (平太阳时)")))
        if self._matched_dts:
            self.match_list.setCurrentRow(0)

    def _on_pick_dir(self) -> None:
        chosen = QFileDialog.getExistingDirectory(self, "选择导出目标文件夹", self.export_dir_edit.text())
        if chosen:
            self.export_dir_edit.setText(chosen)

    def _on_export_ssc(self) -> None:
        if not self._matched_dts:
            self._on_lookup()
        if not self._matched_dts:
            QMessageBox.warning(self, "无法导出脚本", "当前没有匹配到的公历时刻，请先检查八字输入并完成反查。")
            return
        idx = max(0, self.match_list.currentRow())
        dt = self._matched_dts[idx]
        out_dir = Path(self.export_dir_edit.text().strip())
        ssc_path = export_ssc_to_dir(
            dt,
            self._bazi_label,
            out_dir,
            lat_deg=self.lat_spin.value(),
            lon_deg=self.lon_spin.value(),
        )
        QMessageBox.information(self, "脚本导出成功", f"Stellarium 脚本已写入:\n{ssc_path}")

    def _on_export_landscape(self) -> None:
        out_dir = Path(self.export_dir_edit.text().strip())
        try:
            ini_path, png_path = export_landscape_to_dir(out_dir)
        except Exception as exc:
            QMessageBox.critical(self, "地景导出失败", f"生成太乙九宫地景图时出错: {exc}\n请确认目标目录可写且 Pillow 依赖正常。")
            return
        QMessageBox.information(self, "地景导出成功", f"地景文件已生成:\n{ini_path}\n{png_path}")

    def _on_save_prefs(self) -> None:
        updated = {
            "location_name": self.loc_name_edit.text().strip() or "自定义观测点",
            "latitude": round(self.lat_spin.value(), 4),
            "longitude": round(self.lon_spin.value(), 4),
        }
        self.settings_saved.emit(updated)
        QMessageBox.information(self, "配置已保存", f"观测经纬度与地名已保存至:\n{get_data_dir() / 'settings.json'}")
