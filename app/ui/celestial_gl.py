"""纯原生 PyOpenGL 3D 浑天仪天球渲染组件（零 WebView/浏览器内核）."""

from __future__ import annotations

import math
from typing import Any

from OpenGL import GL
from PySide6.QtCore import Qt, QPoint, QPointF
from PySide6.QtGui import QColor, QFont, QPainter, QPen
from PySide6.QtOpenGLWidgets import QOpenGLWidget

from app.core.astronomy import (
    DEFAULT_LATITUDE,
    MANSIONS_28,
    OBLIQUITY_DEG,
    SOLAR_TERMS_24,
)
from app.core.math_engine import EARTHLY_BRANCHES


def _perspective_matrix(fov_deg: float, aspect: float, near: float, far: float) -> list[float]:
    """生成列主序 OpenGL 透视投影矩阵（不依赖外部 GLU 库）."""
    f = 1.0 / math.tan(math.radians(fov_deg) * 0.5)
    nf = 1.0 / (near - far)
    return [
        f / max(aspect, 0.01), 0.0, 0.0, 0.0,
        0.0, f, 0.0, 0.0,
        0.0, 0.0, (far + near) * nf, -1.0,
        0.0, 0.0, (2.0 * far * near) * nf, 0.0,
    ]


def _rotate_axis(vx: float, vy: float, vz: float, ax: float, ay: float, az: float, deg: float) -> tuple[float, float, float]:
    """罗德里格旋转公式，绕单位轴 (ax, ay, az) 旋转 deg 度."""
    rad = math.radians(deg)
    c = math.cos(rad)
    s = math.sin(rad)
    dot = vx * ax + vy * ay + vz * az
    rx = vx * c + (ay * vz - az * vy) * s + ax * dot * (1.0 - c)
    ry = vy * c + (az * vx - ax * vz) * s + ay * dot * (1.0 - c)
    rz = vz * c + (ax * vy - ay * vx) * s + az * dot * (1.0 - c)
    return rx, ry, rz


def _equator_to_world(ra_deg: float, dec_deg: float, lat_deg: float, radius: float) -> tuple[float, float, float]:
    """将赤道坐标 (RA, Dec) 投影至中原观星地平坐标系 (X=东, Y=天顶, Z=南)."""
    # 本地赤道基准：卯(正东)=0°, 午(正南)=90°(+Z), 酉(正西)=-X, 子(正北)=-Z
    ra = math.radians(ra_deg)
    dec = math.radians(dec_deg)
    x0 = radius * math.cos(dec) * math.cos(ra)
    y0 = radius * math.sin(dec)
    z0 = radius * math.cos(dec) * math.sin(ra)
    # 绕东西轴 (X 轴) 倾转 (90 - lat_deg) 使北天极抬升至纬度高度
    tilt = -(90.0 - float(lat_deg))
    return _rotate_axis(x0, y0, z0, 1.0, 0.0, 0.0, tilt)


def _ecliptic_to_world(lon_deg: float, lat_deg: float, radius: float) -> tuple[float, float, float]:
    """将太阳黄经 (0=春分卯, 90=夏至) 先倾转黄赤交角 23.44° 再落入观测地平坐标."""
    lam = math.radians(lon_deg)
    x_eq = radius * math.cos(lam)
    y_eq = radius * math.sin(lam) * math.sin(math.radians(OBLIQUITY_DEG))
    z_eq = radius * math.sin(lam) * math.cos(math.radians(OBLIQUITY_DEG))
    tilt = -(90.0 - float(lat_deg))
    return _rotate_axis(x_eq, y_eq, z_eq, 1.0, 0.0, 0.0, tilt)


class CelestialGLWidget(QOpenGLWidget):
    """纯原生 PyOpenGL 三维浑天仪：三环、子午/卯酉、天轴、28宿、24节气与太阳实时联动."""

    SPHERE_R = 5.0

    def __init__(self, parent: Any = None) -> None:
        super().__init__(parent)
        self.setMinimumSize(360, 320)
        self.yaw_deg = 32.0
        self.pitch_deg = 22.0
        self.distance = 24.5
        self.latitude_deg = DEFAULT_LATITUDE
        self.solar_lon_deg = 0.0
        self._last_pos: QPoint | None = None
        self._gl_ready = False
        self._proj_matrix: list[float] = []

        self.layers: dict[str, bool] = {
            "horizon": True,
            "equator": True,
            "ecliptic": True,
            "meridian": True,
            "mansions": True,
            "axis": True,
            "labels": True,
        }

    def set_latitude(self, lat_deg: float) -> None:
        self.latitude_deg = float(lat_deg)
        self.update()

    def set_solar_lon(self, lon_deg: float) -> None:
        self.solar_lon_deg = float(lon_deg) % 360.0
        self.update()

    def set_layer_visible(self, key: str, visible: bool) -> None:
        if key in self.layers:
            self.layers[key] = bool(visible)
            self.update()

    def reset_view(self) -> None:
        self.yaw_deg = 32.0
        self.pitch_deg = 22.0
        self.distance = 24.5
        self.update()

    def initializeGL(self) -> None:
        try:
            GL.glClearColor(7 / 255.0, 25 / 255.0, 34 / 255.0, 1.0)  # 深玄青 #071922
            GL.glEnable(GL.GL_DEPTH_TEST)
            GL.glEnable(GL.GL_LINE_SMOOTH)
            GL.glEnable(GL.GL_BLEND)
            GL.glBlendFunc(GL.GL_SRC_ALPHA, GL.GL_ONE_MINUS_SRC_ALPHA)
            self._gl_ready = True
        except Exception:
            self._gl_ready = False

    def resizeGL(self, w: int, h: int) -> None:
        if not self._gl_ready or h <= 0:
            return
        GL.glViewport(0, 0, max(w, 1), max(h, 1))
        self._proj_matrix = _perspective_matrix(28.0, w / float(max(h, 1)), 0.5, 100.0)

    def _project_point(self, x: float, y: float, z: float) -> tuple[float, float, bool]:
        """将 3D 世界坐标投影到 Qt 2D 屏幕坐标，用于叠加清晰中文标牌."""
        # 应用视图矩阵: translate(0, 0, -distance) * rotX(pitch) * rotY(yaw)
        x1, y1, z1 = _rotate_axis(x, y, z, 0.0, 1.0, 0.0, self.yaw_deg)
        x2, y2, z2 = _rotate_axis(x1, y1, z1, 1.0, 0.0, 0.0, self.pitch_deg)
        z_eye = z2 - self.distance
        if z_eye >= -0.5:
            return 0.0, 0.0, False
        w = max(self.width(), 1)
        h = max(self.height(), 1)
        f = 1.0 / math.tan(math.radians(28.0) * 0.5)
        aspect = w / float(h)
        ndc_x = (x2 * f / aspect) / (-z_eye)
        ndc_y = (y2 * f) / (-z_eye)
        sx = (ndc_x * 0.5 + 0.5) * w
        sy = (0.5 - ndc_y * 0.5) * h
        return sx, sy, (-1.0 <= ndc_x <= 1.0 and -1.0 <= ndc_y <= 1.0)

    def _draw_circle_points(self, pts: list[tuple[float, float, float]], color: tuple[float, float, float, float], width: float = 2.2) -> None:
        GL.glColor4f(*color)
        GL.glLineWidth(width)
        GL.glBegin(GL.GL_LINE_LOOP)
        for px, py, pz in pts:
            GL.glVertex3f(px, py, pz)
        GL.glEnd()

    def _draw_point_marker(self, x: float, y: float, z: float, size: float, color: tuple[float, float, float, float]) -> None:
        GL.glColor4f(*color)
        GL.glPointSize(size)
        GL.glBegin(GL.GL_POINTS)
        GL.glVertex3f(x, y, z)
        GL.glEnd()

    def paintGL(self) -> None:
        if not self._gl_ready:
            return
        GL.glClear(GL.GL_COLOR_BUFFER_BIT | GL.GL_DEPTH_BUFFER_BIT)
        if not self._proj_matrix:
            self._proj_matrix = _perspective_matrix(28.0, self.width() / float(max(self.height(), 1)), 0.5, 100.0)

        GL.glMatrixMode(GL.GL_PROJECTION)
        GL.glLoadMatrixf(self._proj_matrix)
        GL.glMatrixMode(GL.GL_MODELVIEW)
        GL.glLoadIdentity()
        GL.glTranslatef(0.0, 0.0, -self.distance)
        GL.glRotatef(self.pitch_deg, 1.0, 0.0, 0.0)
        GL.glRotatef(self.yaw_deg, 0.0, 1.0, 0.0)

        r = self.SPHERE_R
        labels_to_draw: list[tuple[float, float, float, str, QColor]] = []

        # 1. 微弱经纬天球参考网格
        GL.glColor4f(0.35, 0.55, 0.65, 0.14)
        GL.glLineWidth(1.0)
        for ring_deg in (-60, -30, 30, 60):
            lat_rad = math.radians(ring_deg)
            rr = r * math.cos(lat_rad)
            yy = r * math.sin(lat_rad)
            GL.glBegin(GL.GL_LINE_LOOP)
            for k in range(48):
                a = math.radians(k * 7.5)
                GL.glVertex3f(rr * math.cos(a), yy, rr * math.sin(a))
            GL.glEnd()

        # 2. 白道地平圈 (水平基准 Y=0, 秘色天青 #0284C7)
        if self.layers["horizon"]:
            pts = [(r * math.cos(math.radians(d)), 0.0, r * math.sin(math.radians(d))) for d in range(0, 360, 4)]
            self._draw_circle_points(pts, (0.22, 0.74, 0.97, 0.92), 2.8)
            # 东西南北地平基准十字线
            GL.glColor4f(0.22, 0.74, 0.97, 0.35)
            GL.glLineWidth(1.2)
            GL.glBegin(GL.GL_LINES)
            GL.glVertex3f(-r, 0.0, 0.0); GL.glVertex3f(r, 0.0, 0.0)
            GL.glVertex3f(0.0, 0.0, -r); GL.glVertex3f(0.0, 0.0, r)
            GL.glEnd()
            labels_to_draw.extend([
                (r + 0.45, 0.0, 0.0, "东 (卯)", QColor("#7DD3FC")),
                (-r - 0.45, 0.0, 0.0, "西 (酉)", QColor("#7DD3FC")),
                (0.0, 0.0, r + 0.45, "南 (午)", QColor("#7DD3FC")),
                (0.0, 0.0, -r - 0.45, "北 (子)", QColor("#7DD3FC")),
            ])

        # 3. 子午圈(金黄)与卯酉圈(青绿)及天顶-天底轴
        if self.layers["meridian"]:
            meridian_pts = [(0.0, r * math.sin(math.radians(d)), r * math.cos(math.radians(d))) for d in range(0, 360, 4)]
            self._draw_circle_points(meridian_pts, (0.96, 0.75, 0.25, 0.65), 1.8)
            prime_pts = [(r * math.cos(math.radians(d)), r * math.sin(math.radians(d)), 0.0) for d in range(0, 360, 4)]
            self._draw_circle_points(prime_pts, (0.20, 0.83, 0.60, 0.55), 1.6)
            GL.glColor4f(0.95, 0.95, 0.95, 0.45)
            GL.glLineWidth(1.4)
            GL.glBegin(GL.GL_LINES)
            GL.glVertex3f(0.0, -r * 1.06, 0.0)
            GL.glVertex3f(0.0, r * 1.06, 0.0)
            GL.glEnd()
            labels_to_draw.append((0.0, r * 1.12, 0.0, "天顶 Zenith", QColor("#E2E8F0")))

        # 4. 天轴 (指向北天极, 倾角=用户纬度)
        if self.layers["axis"]:
            nx, ny, nz = _equator_to_world(0.0, 90.0, self.latitude_deg, r * 1.14)
            sx, sy, sz = _equator_to_world(0.0, -90.0, self.latitude_deg, r * 1.14)
            GL.glColor4f(0.99, 0.85, 0.45, 0.88)
            GL.glLineWidth(2.0)
            GL.glBegin(GL.GL_LINES)
            GL.glVertex3f(sx, sy, sz)
            GL.glVertex3f(nx, ny, nz)
            GL.glEnd()
            self._draw_point_marker(nx, ny, nz, 8.0, (1.0, 0.92, 0.55, 1.0))
            labels_to_draw.append((nx, ny + 0.28, nz, f"天北极 ({self.latitude_deg:.1f}N)", QColor("#FDE68A")))

        # 5. 天赤道圈 (朱砂红 #EF4444)
        if self.layers["equator"]:
            eq_pts = [_equator_to_world(d, 0.0, self.latitude_deg, r) for d in range(0, 360, 4)]
            self._draw_circle_points(eq_pts, (0.92, 0.27, 0.27, 0.95), 3.0)
            for b in EARTHLY_BRANCHES:
                if b["sys_key"] == "equator":
                    bx, by, bz = _equator_to_world(b["angle_deg"], 0.0, self.latitude_deg, r)
                    self._draw_point_marker(bx, by, bz, 6.5, (0.98, 0.45, 0.45, 1.0))

        # 6. 黄道圈 (赤金琥珀 #F59E0B) 与 24 节气点
        if self.layers["ecliptic"]:
            ec_pts = [_ecliptic_to_world(d, self.latitude_deg, r) for d in range(0, 360, 4)]
            self._draw_circle_points(ec_pts, (0.95, 0.65, 0.12, 0.95), 3.0)
            for term in SOLAR_TERMS_24:
                tx, ty, tz = _ecliptic_to_world(term["lon"], self.latitude_deg, r)
                self._draw_point_marker(tx, ty, tz, 5.5 if term["lon"] % 90 == 0 else 4.0, (0.99, 0.80, 0.30, 0.95))
                if term["lon"] % 90 == 0:
                    scale = 0.84 if term["lon"] in (0, 180) else 1.08
                    labels_to_draw.append((tx * scale, ty * scale, tz * scale, term["name"], QColor("#FCD34D")))

        # 7. 二十八星宿星点
        if self.layers["mansions"]:
            for m in MANSIONS_28:
                mx, my, mz = _equator_to_world(m["ra"], m["dec"], self.latitude_deg, r * 0.98)
                c = QColor(m["color"])
                self._draw_point_marker(mx, my, mz, 5.5, (c.redF(), c.greenF(), c.blueF(), 0.92))

        # 8. 太阳实时光球及赤道垂足投影连线
        sun_x, sun_y, sun_z = _ecliptic_to_world(self.solar_lon_deg, self.latitude_deg, r)
        # 计算赤道对应垂足 RA
        lam = math.radians(self.solar_lon_deg)
        eps = math.radians(OBLIQUITY_DEG)
        ra_deg = math.degrees(math.atan2(math.cos(eps) * math.sin(lam), math.cos(lam))) % 360.0
        eq_foot = _equator_to_world(ra_deg, 0.0, self.latitude_deg, r)
        GL.glColor4f(1.0, 0.82, 0.25, 0.72)
        GL.glLineWidth(1.8)
        GL.glBegin(GL.GL_LINES)
        GL.glVertex3f(0.0, 0.0, 0.0)
        GL.glVertex3f(sun_x, sun_y, sun_z)
        GL.glVertex3f(sun_x, sun_y, sun_z)
        GL.glVertex3f(*eq_foot)
        GL.glEnd()
        self._draw_point_marker(sun_x, sun_y, sun_z, 14.0, (1.0, 0.86, 0.22, 1.0))
        self._draw_point_marker(*eq_foot, 7.0, (0.98, 0.45, 0.45, 0.95))
        labels_to_draw.append((sun_x, sun_y + 0.35, sun_z, f"太阳 ({self.solar_lon_deg:.0f}°)", QColor("#FEF08A")))

        # 9. 使用 QPainter 叠绘清晰原生文字标签（避免任何大黑框广告牌）
        if self.layers["labels"]:
            GL.glDisable(GL.GL_DEPTH_TEST)
            painter = QPainter(self)
            painter.setRenderHint(QPainter.RenderHint.Antialiasing)
            painter.setFont(QFont("SimSun", 10, QFont.Weight.Bold))
            for wx, wy, wz, text, qcol in labels_to_draw:
                sx, sy, visible = self._project_point(wx, wy, wz)
                if visible:
                    painter.setPen(QPen(QColor(7, 25, 34, 210), 3))
                    painter.drawText(QPointF(sx + 6, sy + 4), text)
                    painter.setPen(qcol)
                    painter.drawText(QPointF(sx + 5, sy + 3), text)
            painter.end()
            GL.glEnable(GL.GL_DEPTH_TEST)

    def mousePressEvent(self, event: Any) -> None:
        if event.button() == Qt.MouseButton.LeftButton:
            self._last_pos = event.position().toPoint()

    def mouseMoveEvent(self, event: Any) -> None:
        if self._last_pos is not None and (event.buttons() & Qt.MouseButton.LeftButton):
            cur = event.position().toPoint()
            dx = cur.x() - self._last_pos.x()
            dy = cur.y() - self._last_pos.y()
            self._last_pos = cur
            self.yaw_deg = (self.yaw_deg + dx * 0.45) % 360.0
            self.pitch_deg = max(-85.0, min(85.0, self.pitch_deg + dy * 0.45))
            self.update()

    def mouseReleaseEvent(self, event: Any) -> None:
        self._last_pos = None

    def wheelEvent(self, event: Any) -> None:
        delta = event.angleDelta().y()
        if delta != 0:
            self.distance = max(10.0, min(42.0, self.distance - delta * 0.01))
            self.update()
