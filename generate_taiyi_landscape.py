# -*- coding: utf-8 -*-
import os
import math
from PIL import Image, ImageDraw, ImageFont

def build_taiyi_landscape(target_dir=None):
    if target_dir is None:
        appdata = os.environ.get('APPDATA', '')
        target_dir = os.path.join(appdata, 'Stellarium', 'landscapes', 'taiyi_jiugong')
    os.makedirs(target_dir, exist_ok=True)
    
    # 1. 写入 landscape.ini
    ini_path = os.path.join(target_dir, 'landscape.ini')
    ini_content = """[landscape]
name = 太乙九宫立极观星台 (Taiyi Jiugong)
author = Antigravity & User
description = 《易经数理秘笈》太乙九宫八卦、十日天干与十二地支立极天文台
type = spherical
maptex = taiyi_spherical.png
angle_rotatez = -90
minimal_brightness = 0.25

[location]
planet = Earth
name = Luoyang
latitude = +34d40'48"
longitude = +112d27'0"
altitude = 128
timezone = Asia/Shanghai
"""
    with open(ini_path, 'w', encoding='utf-8') as f:
        f.write(ini_content)
    print(f"配置文件已生成: {ini_path}")

    # 2. 生成全景贴图 taiyi_spherical.png
    width = 4096
    height = 2048
    img = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 载入系统字体（带通用回退，兼容无中文字体环境）
    font_path = r"C:\Windows\Fonts\msyh.ttc"
    if not os.path.exists(font_path):
        font_path = r"C:\Windows\Fonts\simsun.ttc"
    if os.path.exists(font_path):
        font_huge = ImageFont.truetype(font_path, 42)
        font_large = ImageFont.truetype(font_path, 28)
        font_mid = ImageFont.truetype(font_path, 20)
        font_small = ImageFont.truetype(font_path, 15)
    else:
        font_huge = ImageFont.load_default()
        font_large = ImageFont.load_default()
        font_mid = ImageFont.load_default()
        font_small = ImageFont.load_default()

    y_horizon = 1024  # 地平线 y 坐标 (高度角 0°)

    # 下半部地面基底：深玄青色渐变 (RGB: 8, 14, 22 到 15, 25, 38)
    # 为保证地平线上方完全透明，仅在 y >= y_horizon 绘制
    for y in range(y_horizon, height):
        ratio = (y - y_horizon) / float(height - y_horizon)
        # 渐变基底，微发光半透明深青玄石色
        r = int(8 + 12 * (1 - ratio))
        g = int(14 + 16 * (1 - ratio))
        b = int(24 + 20 * (1 - ratio))
        a = int(235 + 20 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b, a))

    # 配色规范
    color_gold = (235, 195, 105, 255)       # 描金线
    color_bright_gold = (255, 225, 140, 255) # 亮金
    color_cinnabar = (220, 65, 55, 255)     # 朱砂红
    color_jade = (120, 210, 195, 255)       # 汉白玉青碧
    color_white = (240, 245, 255, 255)      # 纯白微光
    color_dim = (140, 160, 185, 180)        # 暗线

    # 绘制水平分界线与同心环（在等距全景图中，水平直线即代表观察者眼中的地平同心圆环）
    rings = [
        (y_horizon, color_bright_gold, 3),          # 地平线本体
        (y_horizon + 35, color_gold, 1),            # 节气度数底线
        (y_horizon + 110, color_dim, 1),            # 十二地支底线
        (y_horizon + 210, color_gold, 2),           # 十日天干与八卦底线
        (y_horizon + 500, color_dim, 1),            # 太乙九宫内环线
        (y_horizon + 750, color_gold, 2),           # 天心中五宫边界
        (height - 1, color_bright_gold, 2)          # 天底极心
    ]
    for y_pos, col, thickness in rings:
        draw.line([(0, y_pos), (width, y_pos)], fill=col, width=thickness)

    # 3. 周天 360 度刻度与二十四节气（位于地平线下方 0° ~ -4°，y = 1024 ~ 1059）
    solar_terms = [
        (0, "春分(卯)"), (15, "清明"), (30, "谷雨"),
        (45, "立夏"), (60, "小满"), (75, "芒种"),
        (90, "夏至(午)"), (105, "小暑"), (120, "大暑"),
        (135, "立秋"), (150, "处暑"), (165, "白露"),
        (180, "秋分(酉)"), (195, "寒露"), (210, "霜降"),
        (225, "立冬"), (240, "小雪"), (255, "大雪"),
        (270, "冬至(子)"), (285, "小寒"), (300, "大寒"),
        (315, "立春"), (330, "雨水"), (345, "惊蛰")
    ]
    # 注意：方位角与赤经/黄经对应：
    # angle_rotatez = -90 使得 x=0 为正北 (子 0°), x=1024 为正东 (卯 90°), x=2048 为正南 (午 180°), x=3072 为正西 (酉 270°)
    for deg in range(360):
        x = int(deg * width / 360.0)
        if deg % 15 == 0:
            tick_len = 22
            col = color_bright_gold
            width_tick = 2
        elif deg % 5 == 0:
            tick_len = 14
            col = color_gold
            width_tick = 1
        else:
            tick_len = 7
            col = color_dim
            width_tick = 1
        draw.line([(x, y_horizon), (x, y_horizon + tick_len)], fill=col, width=width_tick)

    # 标注二十四节气
    # 太阳在夏至位于正南中天 (180°), 冬至位于北方夜半 (0°), 春分于正东升起 (90°), 秋分于正西落下 (270°)
    for term_deg, term_name in [
        (0, "冬至(子) 0°"), (15, "小寒 15°"), (30, "大寒 30°"),
        (45, "立春 45°"), (60, "雨水 60°"), (75, "惊蛰 75°"),
        (90, "春分(卯) 90°"), (105, "清明 105°"), (120, "谷雨 120°"),
        (135, "立夏 135°"), (150, "小满 150°"), (165, "芒种 165°"),
        (180, "夏至(午) 180°"), (195, "小暑 195°"), (210, "大暑 210°"),
        (225, "立秋 225°"), (240, "处暑 240°"), (255, "白露 255°"),
        (270, "秋分(酉) 270°"), (285, "寒露 285°"), (300, "霜降 300°"),
        (315, "立冬 315°"), (330, "小雪 330°"), (345, "大雪 345°")
    ]:
        x = int(term_deg * width / 360.0)
        bbox = font_small.getbbox(term_name)
        w_text = bbox[2] - bbox[0]
        tx = x - w_text // 2
        # 防止跨越边界
        if tx < 5: tx = 5
        if tx + w_text > width - 5: tx = width - w_text - 5
        draw.text((tx, y_horizon + 22), term_name, font=font_small, fill=color_gold)

    # 4. 十二地支环（y = 1060 ~ 1130）
    branches = [
        (0, "子 (正北)", color_cinnabar),
        (30, "丑 (东北)", color_gold),
        (60, "寅 (东北)", color_gold),
        (90, "卯 (正东)", color_cinnabar),
        (120, "辰 (东南)", color_gold),
        (150, "巳 (东南)", color_gold),
        (180, "午 (正南)", color_cinnabar),
        (210, "未 (西南)", color_gold),
        (240, "申 (西南)", color_gold),
        (270, "酉 (正西)", color_cinnabar),
        (300, "戌 (西北)", color_gold),
        (330, "亥 (西北)", color_gold)
    ]
    for b_deg, b_name, b_col in branches:
        x = int(b_deg * width / 360.0)
        # 绘制辐射经线
        draw.line([(x, y_horizon + 35), (x, height)], fill=color_dim, width=1)
        bbox = font_large.getbbox(b_name)
        w_text = bbox[2] - bbox[0]
        draw.text((x - w_text // 2, y_horizon + 50), b_name, font=font_large, fill=b_col)

    # 5. 十日天干与后天八卦方位环（y = 1140 ~ 1240）
    # 十日天干配方位：东甲乙、南丙丁、西庚辛、北壬癸、中戊己
    # 后天八卦：坎一(北)、艮八(东北)、震三(东)、巽四(东南)、离九(南)、坤二(西南)、兑七(西)、乾六(西北)
    bagua_gan = [
        (0, "坎卦 ☵  [壬癸 · 北极水]", "【一宫 · 坎宫】 天蓬水神 冬至立极", color_white),
        (45, "艮卦 ☶  [东北 · 丑寅]", "【八宫 · 艮宫】 天任土神 立春立极", color_jade),
        (90, "震卦 ☳  [甲乙 · 东方木]", "【三宫 · 震宫】 天冲木神 春分立极", color_bright_gold),
        (135, "巽卦 ☴  [东南 · 辰巳]", "【四宫 · 巽宫】 天辅风神 立夏立极", color_jade),
        (180, "离卦 ☲  [丙丁 · 南方火]", "【九宫 · 离宫】 天英火神 夏至立极", color_cinnabar),
        (225, "坤卦 ☷  [西南 · 未申]", "【二宫 · 坤宫】 天芮土神 立秋立极", color_jade),
        (270, "兑卦 ☱  [庚辛 · 西方金]", "【七宫 · 兑宫】 天柱金神 秋分立极", color_bright_gold),
        (315, "乾卦 ☰  [西北 · 戌亥]", "【六宫 · 乾宫】 天心金神 立冬立极", color_jade)
    ]
    for bg_deg, bg_sym, bg_palace, bg_col in bagua_gan:
        x = int(bg_deg * width / 360.0)
        # 八卦大符号
        bbox = font_large.getbbox(bg_sym)
        w_text = bbox[2] - bbox[0]
        draw.text((x - w_text // 2, y_horizon + 120), bg_sym, font=font_large, fill=bg_col)
        # 太乙九宫所属宫位神位
        bbox2 = font_mid.getbbox(bg_palace)
        w_text2 = bbox2[2] - bbox2[0]
        draw.text((x - w_text2 // 2, y_horizon + 165), bg_palace, font=font_mid, fill=color_gold)

    # 6. 太乙九宫大阵与洛书数理主体层（y = 1250 ~ 1750，俯视核心区）
    luoshu_details = [
        (0, "坎水一宫 (数一)", "戴九履一 · 水生太极 · 冬至夜半之始", "主运: 水运一宫，统领北陆，极阴孕阳"),
        (45, "艮土八宫 (数八)", "六八为足 · 万物成终 · 迎春启蛰之枢", "主运: 土运八宫，位在艮隅，成始成终"),
        (90, "震木三宫 (数三)", "左三右七 · 苍龙昂首 · 仲春万物生发", "主运: 木运三宫，发生之始，青龙腾天"),
        (135, "巽木四宫 (数四)", "二四为肩 · 顺和德化 · 东南风和日暄", "主运: 木运四宫，德泽广布，雷风相薄"),
        (180, "离火九宫 (数九)", "戴九履一 · 朱雀当空 · 夏至南中天阳", "主运: 火运九宫，盛阳当空，炎上万物"),
        (225, "坤土二宫 (数二)", "二四为肩 · 地势坤德 · 西南化育收敛", "主运: 土运二宫，大德含弘，厚德载物"),
        (270, "兑金七宫 (数七)", "左三右七 · 白虎清肃 · 秋分金气凝露", "主运: 金运七宫，从革收成，西陆霜华"),
        (315, "乾金六宫 (数六)", "六八为足 · 天行健顺 · 乾元用九之功", "主运: 金运六宫，天行不息，肃杀敛藏")
    ]
    for ls_deg, ls_title, ls_line1, ls_line2 in luoshu_details:
        x = int(ls_deg * width / 360.0)
        # 绘制主宫大字
        bbox = font_huge.getbbox(ls_title)
        w_text = bbox[2] - bbox[0]
        draw.text((x - w_text // 2, y_horizon + 260), ls_title, font=font_huge, fill=color_bright_gold)
        # 阐释文
        bbox1 = font_mid.getbbox(ls_line1)
        draw.text((x - (bbox1[2] - bbox1[0]) // 2, y_horizon + 340), ls_line1, font=font_mid, fill=color_white)
        bbox2 = font_mid.getbbox(ls_line2)
        draw.text((x - (bbox2[2] - bbox2[0]) // 2, y_horizon + 390), ls_line2, font=font_mid, fill=color_jade)

    # 7. 中五宫天心太极底盘（y = 1750 ~ 2048，观察者垂直低头直视脚底）
    center_text = "【中五宫 · 太极立极天心】  十日之戊己 · 黄极中和枢纽"
    bbox_c = font_huge.getbbox(center_text)
    w_c = bbox_c[2] - bbox_c[0]
    for seg in range(4):
        cx = int((seg + 0.5) * width / 4.0)
        draw.text((cx - w_c // 2, y_horizon + 780), center_text, font=font_huge, fill=color_bright_gold)

    core_sub = "其大无外  其小无内  立竿见影  以立天心  通浑天六虚之变"
    bbox_s = font_large.getbbox(core_sub)
    w_s = bbox_s[2] - bbox_s[0]
    for seg in range(4):
        cx = int((seg + 0.5) * width / 4.0)
        draw.text((cx - w_s // 2, y_horizon + 860), core_sub, font=font_large, fill=color_jade)

    # 保存贴图
    png_path = os.path.join(target_dir, "taiyi_spherical.png")
    print(f"正在生成高清全景图 (4096x2048)...")
    img.save(png_path, "PNG", optimize=True)
    print(f"贴图生成完毕: {png_path} ({os.path.getsize(png_path)} 字节)")

if __name__ == "__main__":
    build_taiyi_landscape()
