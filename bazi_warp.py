# -*- coding: utf-8 -*-
"""
八字时空穿梭引擎 (BaZi Time-Warp for Stellarium)
输入四柱干支八字，逆向推算公历天文时刻，并联动 Stellarium 实现时空精准跳转。
"""

import sys
import os
import re
from datetime import datetime, timedelta

# 天干与地支定义
TIANGAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]
DIZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]
SHICHEN_HOURS = {
    "子": 0, "丑": 2, "寅": 4, "卯": 6, "辰": 8, "巳": 10,
    "午": 12, "未": 14, "申": 16, "酉": 18, "戌": 20, "亥": 22
}

# 六十甲子表
JIAZI = [TIANGAN[i % 10] + DIZHI[i % 12] for i in range(60)]

def parse_input_bazi(text):
    """解析输入的八字文本，提取四柱八字与可选参考年份"""
    # 提取所有包含干支的词
    text = text.strip()
    year_hint = None
    
    # 检查是否有数字年份提示 (例如 1984, 2026)
    year_match = re.search(r'\b(19\d\d|20\d\d|2100)\b', text)
    if year_match:
        year_hint = int(year_match.group(1))
        text = text.replace(year_match.group(0), '')

    # 过滤出所有纯干支字符
    chars = [c for c in text if c in TIANGAN or c in DIZHI]
    if len(chars) < 8:
        # 尝试按干支双字匹配
        pairs = re.findall(r'[' + ''.join(TIANGAN) + '][' + ''.join(DIZHI) + ']', text)
        if len(pairs) == 4:
            return pairs[0], pairs[1], pairs[2], pairs[3], year_hint
        elif len(pairs) == 3:
            return pairs[0], pairs[1], pairs[2], None, year_hint
        return None, None, None, None, year_hint

    # 8个字符两两成对
    gz_year = chars[0] + chars[1]
    gz_month = chars[2] + chars[3]
    gz_day = chars[4] + chars[5]
    gz_hour = chars[6] + chars[7] if len(chars) >= 8 else None
    return gz_year, gz_month, gz_day, gz_hour, year_hint

def find_solar_date(gz_year, gz_month, gz_day, gz_hour=None, year_hint=None):
    """通过干支反查公历日期（极速分治检索算法）"""
    try:
        from borax.calendars.lunardate import LunarDate
    except ImportError:
        print("错误: 缺少 borax 库。请运行: uv pip install borax")
        return []

    # 1. 查找匹配年干支的候选年份
    if gz_year not in JIAZI:
        return []
    y_idx = JIAZI.index(gz_year)
    
    # 搜索范围
    all_years = [y for y in range(1901, 2099) if (y - 4) % 60 == y_idx]
    if year_hint:
        # 优先保留距离提示年份最近的那个
        all_years = sorted(all_years, key=lambda y: abs(y - year_hint))

    # 月支与公历起始月范围
    # 寅0 卯1 辰2 巳3 午4 未5 申6 酉7 戌8 亥9 子10 丑11
    month_zhi = gz_month[1] if len(gz_month) == 2 else ""
    zhi_to_month_approx = {
        "寅": (2, 4),  "卯": (3, 5),  "辰": (4, 4),
        "巳": (5, 5),  "午": (6, 5),  "未": (7, 7),
        "申": (8, 7),  "酉": (9, 7),  "戌": (10, 8),
        "亥": (11, 7), "子": (12, 7), "丑": (1, 5) # 丑月在次年1月
    }

    results = []
    for y in all_years:
        if month_zhi not in zhi_to_month_approx:
            continue
        m_start, d_start = zhi_to_month_approx[month_zhi]
        # 如果是子月、丑月，可能跨到公历次年
        target_year = y if month_zhi != "丑" else y + 1
        try:
            center_dt = datetime(target_year, m_start, d_start)
        except ValueError:
            continue

        # 在节气月前后 20 天内搜索 (共 40 天)
        for delta in range(-20, 25):
            curr = center_dt + timedelta(days=delta)
            if curr.year < 1901 or curr.year > 2099:
                continue
            try:
                ld = LunarDate.from_solar_date(curr.year, curr.month, curr.day)
                if ld.gz_year == gz_year and ld.gz_month == gz_month and ld.gz_day == gz_day:
                    hour_val = 12
                    if gz_hour and len(gz_hour) == 2:
                        zhi_h = gz_hour[1]
                        hour_val = SHICHEN_HOURS.get(zhi_h, 12)
                    target_dt = datetime(curr.year, curr.month, curr.day, hour_val, 0, 0)
                    if target_dt not in results:
                        results.append(target_dt)
            except Exception:
                pass

    return results

def deploy_to_stellarium(target_dt, bazi_str):
    """生成 Stellarium 跳转脚本"""
    appdata = os.environ.get('APPDATA', '')
    scripts_dir = os.path.join(appdata, 'Stellarium', 'scripts')
    os.makedirs(scripts_dir, exist_ok=True)
    
    ssc_path = os.path.join(scripts_dir, 'bazi_warp.ssc')
    iso_time = target_dt.strftime("%Y:%m:%dT%H:%M:%S")
    
    ssc_content = f"""//
// Name: 八字时空穿梭器 (BaZi Warp)
// Description: 跳转至八字对应时空: {bazi_str}
//

core.setDate("{iso_time}", "local");
core.output("已成功穿梭至八字时空：{bazi_str} ({target_dt.strftime('%Y年%m月%d日 %H时')})");
"""
    with open(ssc_path, 'w', encoding='utf-8') as f:
        f.write(ssc_content)
    return ssc_path

def main():
    if len(sys.argv) > 1:
        input_str = " ".join(sys.argv[1:])
    else:
        input_str = "丙午 己亥 丙戌 甲午" # 默认测试用例

    gz_y, gz_m, gz_d, gz_h, y_hint = parse_input_bazi(input_str)
    if not (gz_y and gz_m and gz_d):
        print("八字格式解析失败。支持格式示例:")
        print("  python bazi_warp.py 丙午 己亥 丙戌 甲午")
        print("  python bazi_warp.py 甲子 丙寅 戊午 庚申 1984")
        return

    bazi_str = f"{gz_y}年 {gz_m}月 {gz_d}日" + (f" {gz_h}时" if gz_h else "")
    print(f"正在逆向反推八字时空: {bazi_str}...")

    matches = find_solar_date(gz_y, gz_m, gz_d, gz_h, y_hint)
    if not matches:
        print(f"在公历 1900~2100 年范围内未找到完全吻合此四柱八字的时空。")
        print("提示: 八字可能存在节气月份与干支冲突，或年代超出当前历表范围。")
        return

    print(f"找到 {len(matches)} 个匹配时空:")
    for i, dt in enumerate(matches, 1):
        print(f"  [{i}] 公历时刻: {dt.strftime('%Y-%m-%d %H:%M:%S')} (儒略日/本地平太阳时)")

    # 默认选用第一个（或唯一匹配的）生成 Stellarium 脚本
    chosen_dt = matches[0]
    ssc_file = deploy_to_stellarium(chosen_dt, bazi_str)
    print(f"\nStellarium 穿梭脚本已生成: {ssc_file}")
    print(f"时空坐标已锁定: {chosen_dt.strftime('%Y年%m月%d日 %H:%M:%S')}")
    print("在 Stellarium 中按 F12 -> 选中 'bazi_warp.ssc' -> 点击运行即可一键穿越！")

if __name__ == "__main__":
    main()
