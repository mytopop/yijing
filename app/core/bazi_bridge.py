"""八字干支反查与 Stellarium 脚本/全天球地景沙箱导出桥接层."""

from __future__ import annotations

from datetime import datetime
from pathlib import Path
from typing import Any

from app.core.astronomy import DEFAULT_LATITUDE, DEFAULT_LONGITUDE


def lookup_bazi_datetimes(bazi_text: str) -> dict[str, Any]:
    """解析八字并反查公元 1901~2099 年匹配时刻，失败返回清晰状态而非伪造结果."""
    from bazi_warp import find_solar_date, parse_input_bazi

    gz_y, gz_m, gz_d, gz_h, y_hint = parse_input_bazi(bazi_text)
    if not (gz_y and gz_m and gz_d):
        return {
            "status": "invalid_input",
            "message": "八字格式未能解析，请输入至少三柱干支（示例：丙午 己亥 丙戌 甲午 或 甲子 丙寅 戊午 庚申 1984）。",
            "matches": [],
            "bazi_label": "",
        }

    matches = find_solar_date(gz_y, gz_m, gz_d, gz_h, y_hint)
    label = f"{gz_y}年 {gz_m}月 {gz_d}日" + (f" {gz_h}时" if gz_h else "")
    if not matches:
        return {
            "status": "not_found",
            "message": f"在 1901~2099 年历表范围内未找到完全吻合 [{label}] 的公历时刻，请核对节气月令与日柱干支。",
            "matches": [],
            "bazi_label": label,
        }

    return {
        "status": "ok",
        "message": f"共检索到 {len(matches)} 个吻合 [{label}] 的时空坐标。",
        "matches": matches,
        "bazi_label": label,
    }


def export_ssc_to_dir(
    target_dt: datetime,
    label: str,
    out_dir: Path | str,
    lat_deg: float = DEFAULT_LATITUDE,
    lon_deg: float = DEFAULT_LONGITUDE,
) -> Path:
    """将指定时刻与观测经纬度生成为 Stellarium .ssc 脚本并写入指定目录."""
    dest = Path(out_dir)
    dest.mkdir(parents=True, exist_ok=True)
    ssc_path = dest / "bazi_warp.ssc"
    iso_time = target_dt.strftime("%Y:%m:%dT%H:%M:%S")
    content = (
        f"// Name: Yijing Spacetime Warp ({label})\n"
        f"// Generated offline by Yijing Mathematics Desktop\n\n"
        f"core.setObserverLocation({lon_deg:.4f}, {lat_deg:.4f}, 120, 1, \"Yijing Site\", \"Earth\");\n"
        f"core.setDate(\"{iso_time}\", \"local\");\n"
        f"core.output(\"Spacetime target: {label} ({target_dt.strftime('%Y-%m-%d %H:%M:%S')})\");\n"
    )
    ssc_path.write_text(content, encoding="utf-8")
    return ssc_path


def export_landscape_to_dir(out_dir: Path | str) -> tuple[Path, Path]:
    """在指定目录生成太乙九宫浑天地景包（landscape.ini 与 taiyi_spherical.png）."""
    from generate_taiyi_landscape import build_taiyi_landscape

    dest = Path(out_dir)
    dest.mkdir(parents=True, exist_ok=True)
    build_taiyi_landscape(target_dir=str(dest))
    return dest / "landscape.ini", dest / "taiyi_spherical.png"
