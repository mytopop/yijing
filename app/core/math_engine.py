"""梁致堂《易经数理秘笈》离散数理、太乙 81 宫矩阵与周天 360 度核心算子."""

from __future__ import annotations

import csv
import io
from pathlib import Path
from typing import Any

EARTHLY_BRANCHES: list[dict[str, Any]] = [
    {"idx": 0, "name": "子", "rem": 1, "angle_deg": 90.0, "system": "赤道(天)", "sys_key": "equator", "color": "#b91c1c", "sub": "冬至"},
    {"idx": 1, "name": "丑", "rem": 2, "angle_deg": 60.0, "system": "黄道(地)", "sys_key": "ecliptic", "color": "#d97706", "sub": ""},
    {"idx": 2, "name": "寅", "rem": 3, "angle_deg": 30.0, "system": "白道(万物)", "sys_key": "lunar", "color": "#0284c7", "sub": "鬼门"},
    {"idx": 3, "name": "卯", "rem": 4, "angle_deg": 0.0, "system": "赤道(天)", "sys_key": "equator", "color": "#b91c1c", "sub": "春分"},
    {"idx": 4, "name": "辰", "rem": 5, "angle_deg": 330.0, "system": "黄道(地)", "sys_key": "ecliptic", "color": "#d97706", "sub": ""},
    {"idx": 5, "name": "巳", "rem": 6, "angle_deg": 300.0, "system": "白道(万物)", "sys_key": "lunar", "color": "#0284c7", "sub": "地户"},
    {"idx": 6, "name": "午", "rem": 7, "angle_deg": 270.0, "system": "赤道(天)", "sys_key": "equator", "color": "#b91c1c", "sub": "夏至"},
    {"idx": 7, "name": "未", "rem": 8, "angle_deg": 240.0, "system": "黄道(地)", "sys_key": "ecliptic", "color": "#d97706", "sub": ""},
    {"idx": 8, "name": "申", "rem": 9, "angle_deg": 210.0, "system": "白道(万物)", "sys_key": "lunar", "color": "#0284c7", "sub": "人门"},
    {"idx": 9, "name": "酉", "rem": 10, "angle_deg": 180.0, "system": "赤道(天)", "sys_key": "equator", "color": "#b91c1c", "sub": "秋分"},
    {"idx": 10, "name": "戌", "rem": 11, "angle_deg": 150.0, "system": "黄道(地)", "sys_key": "ecliptic", "color": "#d97706", "sub": ""},
    {"idx": 11, "name": "亥", "rem": 0, "angle_deg": 120.0, "system": "白道(万物)", "sys_key": "lunar", "color": "#0284c7", "sub": "天门"},
]

PALACE_NAMES: dict[int, str] = {
    1: "坎一宫 (水 · 赤道天)",
    2: "坤二宫 (土 · 黄道地)",
    3: "震三宫 (木 · 白道人)",
    4: "巽四宫 (木 · 赤道天)",
    5: "中五宫 (土 · 黄道地)",
    6: "乾六宫 (金 · 白道人)",
    7: "兑七宫 (金 · 赤道天)",
    8: "艮八宫 (土 · 黄道地)",
    9: "离九宫 (火 · 白道人)",
}

# 洛书九宫标准 3x3 排布（左四九二、中三五七、右八一六），对应原著太乙 81 宫矩阵
LUOSHU_PALACES_EXACT: list[dict[str, Any]] = [
    {"num": 4, "name": "巽四宫 (木)", "numbers": [31, 76, 13, 22, 40, 58, 67, 4, 49]},
    {"num": 9, "name": "离九宫 (火)", "numbers": [36, 81, 18, 27, 45, 63, 72, 9, 54]},
    {"num": 2, "name": "坤二宫 (土)", "numbers": [29, 74, 11, 20, 38, 56, 65, 2, 47]},
    {"num": 3, "name": "震三宫 (木)", "numbers": [30, 75, 12, 21, 39, 57, 66, 3, 48]},
    {"num": 5, "name": "中五宫 (土)", "numbers": [32, 77, 14, 23, 41, 59, 68, 5, 50]},
    {"num": 7, "name": "兑七宫 (金)", "numbers": [34, 79, 16, 25, 43, 61, 70, 7, 52]},
    {"num": 8, "name": "艮八宫 (土)", "numbers": [35, 80, 17, 26, 44, 62, 71, 8, 53]},
    {"num": 1, "name": "坎一宫 (水)", "numbers": [28, 73, 10, 19, 37, 55, 64, 1, 46]},
    {"num": 6, "name": "乾六宫 (金)", "numbers": [33, 78, 15, 24, 42, 60, 69, 6, 51]},
]

TAIYI_81_SUB_LABELS: dict[int, str] = {
    31: "(四₄)", 76: "(四₉)", 13: "(四₂)", 22: "(四₃)", 40: "(四₅)", 58: "(四₇)", 67: "(四₈)", 4: "(四₁)", 49: "(四₆)",
    36: "(九₄)", 81: "(九₉)", 18: "(九₂)", 27: "(九₃)", 45: "(九₅)", 63: "(九₇)", 72: "(九₈)", 9: "(九₁)", 54: "(九₆)",
    29: "(二₄)", 74: "(二₉)", 11: "(二₂)", 20: "(二₃)", 38: "(二₅)", 56: "(二₇)", 65: "(二₈)", 2: "(二₁)", 47: "(二₆)",
    30: "(三₄)", 75: "(三₉)", 12: "(三₂)", 21: "(三₃)", 39: "(三₅)", 57: "(三₇)", 66: "(三₈)", 3: "(三₁)", 48: "(三₆)",
    32: "(五₄)", 77: "(五₉)", 14: "(五₂)", 23: "(五₃)", 41: "(五₅)", 59: "(五₇)", 68: "(五₈)", 5: "(五₁)", 50: "(五₆)",
    34: "(七₄)", 79: "(七₉)", 16: "(七₂)", 25: "(七₃)", 43: "(七₅)", 61: "(七₇)", 70: "(七₈)", 7: "(七₁)", 52: "(七₆)",
    35: "(八₄)", 80: "(八₉)", 17: "(八₂)", 26: "(八₃)", 44: "(八₅)", 62: "(八₇)", 71: "(八₈)", 8: "(八₁)", 53: "(八₆)",
    28: "(一₄)", 73: "(一₉)", 10: "(一₂)", 19: "(一₃)", 37: "(一₅)", 55: "(一₇)", 64: "(一₈)", 1: "(一₁)", 46: "(一₆)",
    33: "(六₄)", 78: "(六₉)", 15: "(六₂)", 24: "(六₃)", 42: "(六₅)", 60: "(六₇)", 69: "(六₈)", 6: "(六₁)", 51: "(六₆)",
}

ZHOUTIAN_360_PALACES: dict[int, dict[str, Any]] = {
    1: {
        "name": "赤标一宫 (坎一水)",
        "sys": "赤道(天)",
        "color": "#b91c1c",
        "base_seq": [1, 10, 19, 28, 37, 46, 55, 64, 73],
        "desc": "原书 P241 附表·赤标一宫：1 行纵横进数为 9，2 行为 90，3 行为 171。自第 2 行 10 履卦之数起纵横衍进，纪得周天 90°（一象限），主坎水阳气初萌。",
    },
    4: {
        "name": "赤标四宫 (巽四木)",
        "sys": "赤道(天)",
        "color": "#b91c1c",
        "base_seq": [4, 13, 22, 31, 40, 49, 58, 67, 76],
        "desc": "原书 P242 附表·赤标四宫：1 行纵横进数为 36，2 行为 117，3 行为 198。尽为 81 之矩数，总揽周天太虚 360° 气数。",
    },
    7: {
        "name": "赤标七宫 (兑七金)",
        "sys": "赤道(天)",
        "color": "#b91c1c",
        "base_seq": [7, 16, 25, 34, 43, 52, 61, 70, 79],
        "desc": "原书 P242 附表·赤标七宫：1 行纵横进数为 63，2 行为 144，3 行为 225。既济 63 九₇ 之卦，应周天 630°。",
    },
    2: {
        "name": "黄标二宫 (坤二土)",
        "sys": "黄道(地)",
        "color": "#d97706",
        "base_seq": [2, 11, 20, 29, 38, 47, 56, 65, 74],
        "desc": "原书 P243 附表·黄标二宫：1 行进数为 18，2 行为 99，3 行为 180。以 180° 逐位衍进，形成天周大圆之直径。",
    },
    5: {
        "name": "黄标五宫 (中五土)",
        "sys": "黄道(地)",
        "color": "#d97706",
        "base_seq": [5, 14, 23, 32, 41, 50, 59, 68, 77],
        "desc": "原书 P243 附表·黄标五宫：1 行进数为 45，2 行为 126，3 行为 207。黄赤相交萃卦 45 九₅，以 450° 逐位衍进。",
    },
    8: {
        "name": "黄标八宫 (艮八土)",
        "sys": "黄道(地)",
        "color": "#d97706",
        "base_seq": [8, 17, 26, 35, 44, 53, 62, 71, 80],
        "desc": "原书 P244 附表·黄标八宫：1 行进数为 72，2 行为 153，3 行为 234。以 720° 逐位衍进，水纪周天 2 倍之数。",
    },
    3: {
        "name": "白标三宫 (震三木)",
        "sys": "白道(万物)",
        "color": "#0284c7",
        "base_seq": [3, 12, 21, 30, 39, 48, 57, 66, 75],
        "desc": "原书 P244 附表·白标三宫：1 行进数为 27，2 行为 108，3 行为 189。以 270° 逐位衍进，颐卦 27 九₃ 全得天度。",
    },
    6: {
        "name": "白标六宫 (乾六金)",
        "sys": "白道(万物)",
        "color": "#0284c7",
        "base_seq": [6, 15, 24, 33, 42, 51, 60, 69, 78],
        "desc": "原书 P245 附表·白标六宫：1 行进数为 54，2 行为 135，3 行为 216。归妹 54 九₆ 之卦，以 540° 逐位衍进。",
    },
    9: {
        "name": "白标九宫 (离九火)",
        "sys": "白道(万物)",
        "color": "#0284c7",
        "base_seq": [9, 18, 27, 36, 45, 54, 63, 72, 81],
        "desc": "原书 P245 附表·白标九宫：1 行进数为 81，2 行为 162，3 行为 243。9 宫方数 81 矩总摄，以 810° 逐位衍进。",
    },
}


def mod12_branch_index(n: int) -> int:
    """正整数模 12 转地支索引：余 1..11 对应 0..10 (子..戌)，整除(余 0) 归 11 (亥)."""
    rem = int(n) % 12
    return 11 if rem == 0 else rem - 1


def digit_root(n: int) -> int:
    """众和数归九：连续各位相加至一位数 (1..9，0 返回 0)."""
    val = abs(int(n))
    if val == 0:
        return 0
    return ((val - 1) % 9) + 1


def system_by_palace(palace_num: int) -> tuple[str, str]:
    """根据洛书九宫数 (1..9) 归入天赤道/地黄道/人白道三标."""
    if palace_num in (1, 4, 7):
        return "赤道(天)", "#b91c1c"
    if palace_num in (2, 5, 8):
        return "黄道(地)", "#d97706"
    return "白道(万物)", "#0284c7"


def _polygon_shape_name(unique_count: int) -> str:
    return {
        1: "定点收敛 (1点)",
        2: "子午/对冲直径 (2点)",
        3: "三合正三角形 (3点)",
        4: "四正/四维方阵 (4点)",
        6: "六合正六边形 (6点)",
        12: "周天十二全息轮 (12点)",
    }.get(unique_count, f"{unique_count} 阶多边形")


def analyze_number(n: int) -> dict[str, Any]:
    """执行任意正整数的 12 步数理推演流水线（模12定位、归九落宫、矩次跃迁、12步跳步轨迹）."""
    num = int(n)
    if num <= 0:
        raise ValueError("推演数字必须为正整数 (>= 1)")

    b_idx = mod12_branch_index(num)
    branch_info = EARTHLY_BRANCHES[b_idx]
    d_root = digit_root(num)
    ju_index = (num - 1) // 81 + 1
    in_ju_pos = ((num - 1) % 81) + 1
    hex_id = ((num - 1) % 64) + 1
    gui_60 = ((num - 1) % 60) + 1

    steps_12: list[dict[str, Any]] = []
    visited_indices: list[int] = []
    for step in range(1, 13):
        val = num * step
        s_idx = mod12_branch_index(val)
        s_branch = EARTHLY_BRANCHES[s_idx]
        visited_indices.append(s_idx)
        steps_12.append(
            {
                "step": step,
                "value": val,
                "rem12": val % 12 or 12,
                "branch": s_branch["name"],
                "branch_idx": s_idx,
                "system": s_branch["system"],
                "color": s_branch["color"],
                "digit_root": digit_root(val),
            }
        )

    return {
        "input": num,
        "rem12": num % 12 or 12,
        "branch": branch_info["name"],
        "branch_idx": b_idx,
        "system": branch_info["system"],
        "color": branch_info["color"],
        "digit_root": d_root,
        "palace_name": PALACE_NAMES.get(d_root, "未知"),
        "ju_index": ju_index,
        "in_ju_pos": in_ju_pos,
        "in_ju_label": TAIYI_81_SUB_LABELS.get(in_ju_pos, ""),
        "hex_id": hex_id,
        "gui_60": gui_60,
        "shape_name": _polygon_shape_name(len(set(visited_indices))),
        "steps_12": steps_12,
    }


def get_palace_matrix_rows(palace_num: int) -> list[dict[str, Any]]:
    """生成周天 360° 大表某宫 1~9 行衍进数据（每行纵横进数 = palace*9 + (row-1)*81）."""
    info = ZHOUTIAN_360_PALACES[palace_num]
    base_seq = info["base_seq"]
    rows: list[dict[str, Any]] = []
    for r in range(1, 10):
        step_sum = palace_num * 9 + (r - 1) * 81
        seq_val = base_seq[r - 1]
        rows.append(
            {
                "row": r,
                "grid_num": seq_val,
                "sub_label": TAIYI_81_SUB_LABELS.get(seq_val, ""),
                "zhoutian_deg": step_sum,
                "cycles_360": round(step_sum / 360.0, 2),
                "quadrants_90": round(step_sum / 90.0, 2),
            }
        )
    return rows


def format_analysis_csv(n: int) -> str:
    """将任意正整数的 1~12 步跃迁明细格式化为标准 CSV 文本."""
    res = analyze_number(n)
    buf = io.StringIO(newline="")
    writer = csv.writer(buf, lineterminator="\n")
    writer.writerow(["步序", "数值", "模12余数", "地支", "三道系统", "众和归九"])
    for st in res["steps_12"]:
        writer.writerow(
            [
                f"第{st['step']}步",
                st["value"],
                st["rem12"],
                st["branch"],
                st["system"],
                st["digit_root"],
            ]
        )
    return buf.getvalue()


def format_analysis_markdown(n: int) -> str:
    """将任意正整数的 12 步数理推演汇总与明细格式化为 Markdown 报告."""
    from app.core.astronomy import HEXAGRAMS_64

    res = analyze_number(n)
    hx = HEXAGRAMS_64.get(res["hex_id"], {})
    hex_label = f"第 {res['hex_id']} 卦 {hx.get('symbol', '')} {hx.get('fullName', '')}".strip()

    lines = [
        f"# 易经数理秘笈 · 12 步数理推演报告（输入：{res['input']}）",
        "",
        "## 一、基础数理归属",
        "",
        f"- **基准定位**: {res['branch']}位 (模 12 余 {res['rem12']}) · {res['system']}",
        f"- **众和归九**: {res['digit_root']} ({res['palace_name']})",
        f"- **太乙矩次**: 第 {res['ju_index']} 矩第 {res['in_ju_pos']} 位 {res['in_ju_label']}",
        f"- **六十甲子规**: 第 {res['gui_60']}",
        f"- **对应周易卦象**: {hex_label}",
        f"- **12 步跳步形态**: {res['shape_name']}",
        "",
        "## 二、1~12 步跃迁明细",
        "",
        "| 步序 | 数值 k×n | 模 12 余数 | 地支 | 三道系统 | 众和归九 |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    for st in res["steps_12"]:
        lines.append(
            f"| 第 {st['step']} 步 | {st['value']} | {st['rem12']} | {st['branch']} | {st['system']} | {st['digit_root']} |"
        )
    lines.append("")
    return "\n".join(lines)


def export_analysis_report(n: int, target_path: Path | str, fmt: str) -> Path:
    """将 12 步推演报告导出到用户指定文件路径 (fmt 支持 'csv' 或 'md')."""
    fmt_norm = fmt.strip().lower()
    if fmt_norm not in ("csv", "md"):
        raise ValueError(f"不支持的导出格式 '{fmt}'，请选用 'csv' 或 'md'。")

    dest = Path(target_path)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if fmt_norm == "csv":
        content = format_analysis_csv(n)
        dest.write_text(content, encoding="utf-8-sig")
    else:
        content = format_analysis_markdown(n)
        dest.write_text(content, encoding="utf-8")
    return dest
