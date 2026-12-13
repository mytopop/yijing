"""宋代金石暖玉（日读）与深玄青（夜观）双主题 QSS 样式规范."""

from __future__ import annotations

THEMES: dict[str, dict[str, str]] = {
    "day": {
        "name": "日读 · 宋代金石暖玉",
        "bg": "#F8F4EC",
        "surface": "#FFFDF9",
        "surface_alt": "#F1E9DA",
        "sidebar_bg": "#15232E",
        "sidebar_text": "#E7DFCE",
        "sidebar_active": "#B45309",
        "border": "#D6C8AF",
        "accent": "#B45309",
        "accent_hover": "#92400E",
        "text": "#1E293B",
        "text_muted": "#57534E",
        "equator": "#B91C1C",
        "ecliptic": "#D97706",
        "lunar": "#0284C7",
    },
    "night": {
        "name": "夜观 · 深玄青苍穹",
        "bg": "#0B1620",
        "surface": "#112230",
        "surface_alt": "#162C3D",
        "sidebar_bg": "#071119",
        "sidebar_text": "#CBD5E1",
        "sidebar_active": "#D97706",
        "border": "#223D54",
        "accent": "#D97706",
        "accent_hover": "#F59E0B",
        "text": "#E2E8F0",
        "text_muted": "#94A3B8",
        "equator": "#EF4444",
        "ecliptic": "#F59E0B",
        "lunar": "#38BDF8",
    },
}


def get_palette(theme_name: str) -> dict[str, str]:
    """返回合法主题色板，未知键默认回退为 day（日读暖玉）."""
    return THEMES.get(theme_name, THEMES["day"])


def build_stylesheet(theme_name: str) -> str:
    """生成高可读性、无刺眼渐变与无阴影冗余的原生 Qt 样式表."""
    p = get_palette(theme_name)
    return f"""
    QMainWindow, QWidget#RootContainer {{
        background-color: {p['bg']};
        color: {p['text']};
        font-family: "SimSun", "Microsoft YaHei", "Times New Roman", sans-serif;
        font-size: 13px;
    }}
    QFrame#Sidebar {{
        background-color: {p['sidebar_bg']};
        border-right: 1px solid {p['border']};
    }}
    QLabel#SidebarTitle {{
        color: #FDE68A;
        font-size: 17px;
        font-weight: bold;
        padding: 4px 2px;
    }}
    QLabel#SidebarSub {{
        color: #94A3B8;
        font-size: 11px;
    }}
    QPushButton[nav="true"] {{
        background-color: transparent;
        color: {p['sidebar_text']};
        border: 1px solid transparent;
        border-radius: 6px;
        text-align: left;
        padding: 10px 12px;
        font-size: 13px;
    }}
    QPushButton[nav="true"]:hover {{
        background-color: rgba(255, 255, 255, 0.08);
    }}
    QPushButton[nav="true"][active="true"] {{
        background-color: {p['sidebar_active']};
        color: #FFFFFF;
        font-weight: bold;
    }}
    QFrame[card="true"] {{
        background-color: {p['surface']};
        border: 1px solid {p['border']};
        border-radius: 8px;
    }}
    QLabel[heading="true"] {{
        color: {p['text']};
        font-size: 16px;
        font-weight: bold;
    }}
    QLabel[subheading="true"] {{
        color: {p['accent']};
        font-size: 13px;
        font-weight: bold;
    }}
    QLabel[muted="true"] {{
        color: {p['text_muted']};
        font-size: 12px;
    }}
    QLineEdit, QSpinBox, QDoubleSpinBox, QComboBox {{
        background-color: {p['surface']};
        color: {p['text']};
        border: 1px solid {p['border']};
        border-radius: 5px;
        padding: 5px 8px;
        min-height: 24px;
    }}
    QLineEdit:focus, QSpinBox:focus, QDoubleSpinBox:focus {{
        border: 1px solid {p['accent']};
    }}
    QPushButton[primary="true"] {{
        background-color: {p['accent']};
        color: #FFFFFF;
        border: none;
        border-radius: 5px;
        padding: 7px 14px;
        font-weight: bold;
    }}
    QPushButton[primary="true"]:hover {{
        background-color: {p['accent_hover']};
    }}
    QPushButton[secondary="true"] {{
        background-color: {p['surface_alt']};
        color: {p['text']};
        border: 1px solid {p['border']};
        border-radius: 5px;
        padding: 6px 12px;
    }}
    QPushButton[secondary="true"]:hover {{
        border-color: {p['accent']};
    }}
    QTableWidget, QListWidget, QTextEdit {{
        background-color: {p['surface']};
        color: {p['text']};
        border: 1px solid {p['border']};
        border-radius: 6px;
        gridline-color: {p['border']};
    }}
    QHeaderView::section {{
        background-color: {p['surface_alt']};
        color: {p['text']};
        border: none;
        border-bottom: 1px solid {p['border']};
        border-right: 1px solid {p['border']};
        padding: 5px;
        font-weight: bold;
    }}
    QCheckBox {{
        color: {p['text']};
        spacing: 6px;
    }}
    QScrollArea {{
        border: none;
        background-color: transparent;
    }}
    """
