"""
《天元周天三百六十度与易矩合璧全景图》高精度绘制生成器
严格结合《周髀算经》《易经数理秘笈》与古代天圆地方算经模型：
- 天元：周天 360 度精准度数环、二十八星宿、二十四节气、四象神位
- 易矩：正方大矩地盘、十二月建地支、十二消息辟卦六爻象、天门地户四维
- 天心：中央北斗七星紫微垣旋转、九九八十一大矩九宫方阵底纹
"""

import os
import math
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.path import Path

# 配置全局中文字体与图形渲染
plt.rcParams['font.sans-serif'] = ['Microsoft YaHei', 'SimHei', 'KaiTi', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False

OUTPUT_PATH = r"e:\文档\我的文档\易经数理\assets\天元周天易矩数理图.png"

def create_tianyuan_yiju_diagram():
    # 1. 严格遵守规范：先删除同名旧图，确保产物唯一
    if os.path.exists(OUTPUT_PATH):
        try:
            os.remove(OUTPUT_PATH)
        except Exception as e:
            pass

    # 确保输出目录存在
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

    # 2. 创建超高清画布 (3000 x 3000 像素, 300 DPI)
    fig, ax = plt.subplots(figsize=(16, 16), dpi=300)
    ax.set_facecolor('#080d1a')  # 深邃青绀色夜空底色
    fig.patch.set_facecolor('#080d1a')

    # 设置坐标范围与比例
    R_CANVAS = 14.5
    ax.set_xlim(-R_CANVAS, R_CANVAS)
    ax.set_ylim(-R_CANVAS, R_CANVAS)
    ax.set_aspect('equal')
    ax.axis('off')

    # 背景微弱星宿粒子点缀 (确定性种子，保持典雅)
    np.random.seed(42)
    bg_x = np.random.uniform(-R_CANVAS, R_CANVAS, 280)
    bg_y = np.random.uniform(-R_CANVAS, R_CANVAS, 280)
    bg_sizes = np.random.uniform(0.5, 2.5, 280)
    bg_alphas = np.random.uniform(0.15, 0.55, 280)
    for bx, by, bs, ba in zip(bg_x, bg_y, bg_sizes, bg_alphas):
        ax.scatter(bx, by, s=bs, color='#e0f2fe', alpha=ba, edgecolors='none')

    # -------------------------------------------------------------
    # 第一层：外围天元大圆 (周天 360 度圆环体系)
    # -------------------------------------------------------------
    # 外部同心装饰仪轨圆
    circle_outermost = plt.Circle((0, 0), 13.8, fill=False, edgecolor='#3b82f6', linewidth=1.2, alpha=0.4)
    circle_outer_border = plt.Circle((0, 0), 13.5, fill=False, edgecolor='#d97706', linewidth=2.5, alpha=0.85)
    circle_deg_outer = plt.Circle((0, 0), 13.2, fill=False, edgecolor='#93c5fd', linewidth=1.0, alpha=0.6)
    circle_deg_inner = plt.Circle((0, 0), 12.3, fill=False, edgecolor='#93c5fd', linewidth=1.0, alpha=0.6)
    circle_xiu_outer = plt.Circle((0, 0), 12.25, fill=False, edgecolor='#d97706', linewidth=1.5, alpha=0.7)
    circle_xiu_inner = plt.Circle((0, 0), 10.9, fill=False, edgecolor='#d97706', linewidth=1.2, alpha=0.6)
    circle_jieqi_inner = plt.Circle((0, 0), 9.6, fill=False, edgecolor='#60a5fa', linewidth=1.2, alpha=0.5)

    for c in [circle_outermost, circle_outer_border, circle_deg_outer, circle_deg_inner, 
              circle_xiu_outer, circle_xiu_inner, circle_jieqi_inner]:
        ax.add_patch(c)

    # 填充环带浅底色
    xiu_ring = patches.Wedge((0, 0), 12.25, 0, 360, width=1.35, facecolor='#1e293b', alpha=0.35)
    jieqi_ring = patches.Wedge((0, 0), 10.9, 0, 360, width=1.3, facecolor='#0f172a', alpha=0.45)
    ax.add_patch(xiu_ring)
    ax.add_patch(jieqi_ring)

    # 绘制周天 360 度精密刻度线与文字
    # 注意：古图方位上南(午 90°笛卡尔角)下北(子 270°笛卡尔角)左东(卯 180°笛卡尔角)右西(酉 0°笛卡尔角)
    # 设定正北子位对应周天 0° (笛卡尔 270°)，顺时针递增：
    # 子=0°(下, 270°), 丑=30°(240°), 寅=60°(210°), 卯=90°(左, 180°), 辰=120°(150°), 巳=150°(120°),
    # 午=180°(上, 90°), 未=210°(60°), 申=240°(30°), 酉=270°(右, 0°), 戌=300°(330°), 亥=330°(300°)
    for deg in range(360):
        # 笛卡尔角 (弧度)
        cart_deg = (270 - deg) % 360
        rad = math.radians(cart_deg)
        
        # 刻度长度分级
        if deg % 30 == 0:
            r1, r2 = 12.3, 13.2
            lw = 1.6
            color = '#fbbf24'
            # 标注度数文字
            tx = 13.45 * math.cos(rad)
            ty = 13.45 * math.sin(rad)
            rot = cart_deg - 90 if math.cos(rad) >= 0 else cart_deg + 90
            ax.text(tx, ty, f"{deg}°", fontsize=7.5, color='#fef08a', ha='center', va='center',
                    rotation=rot, rotation_mode='anchor', fontweight='bold')
        elif deg % 10 == 0:
            r1, r2 = 12.5, 13.2
            lw = 1.0
            color = '#fde68a'
        elif deg % 5 == 0:
            r1, r2 = 12.7, 13.2
            lw = 0.7
            color = '#93c5fd'
        else:
            r1, r2 = 12.9, 13.2
            lw = 0.35
            color = '#64748b'

        x1 = r1 * math.cos(rad)
        y1 = r1 * math.sin(rad)
        x2 = r2 * math.cos(rad)
        y2 = r2 * math.sin(rad)
        ax.plot([x1, x2], [y1, y2], color=color, linewidth=lw)

    # 绘制二十八星宿 (红字朱砂金印，均布于二十八宿环)
    # 二十八宿顺序：角亢氐房心尾箕(东) 斗牛女虚危室壁(北) 奎娄胃昴毕觜参(西) 井鬼柳星张翼轸(南)
    XIU_28 = [
        # 东方七宿 (左方·青龙)
        ("角", "木蛟", "#38bdf8", 60),  ("亢", "金龙", "#38bdf8", 73),  ("氐", "土貉", "#38bdf8", 86),
        ("房", "日兔", "#38bdf8", 99),  ("心", "月狐", "#38bdf8", 112), ("尾", "火虎", "#38bdf8", 125), ("箕", "水豹", "#38bdf8", 138),
        # 南方七宿 (上方·朱雀)
        ("井", "木犴", "#f87171", 151), ("鬼", "金羊", "#f87171", 164), ("柳", "土獐", "#f87171", 177),
        ("星", "日马", "#f87171", 190), ("张", "月鹿", "#f87171", 203), ("翼", "火蛇", "#f87171", 216), ("轸", "水蚓", "#f87171", 229),
        # 西方七宿 (右方·白虎)
        ("奎", "木狼", "#fbbf24", 242), ("娄", "金狗", "#fbbf24", 255), ("胃", "土雉", "#fbbf24", 268),
        ("昴", "日鸡", "#fbbf24", 281), ("毕", "月乌", "#fbbf24", 294), ("觜", "火猴", "#fbbf24", 307), ("参", "水猿", "#fbbf24", 320),
        # 北方七宿 (下方·玄武)
        ("斗", "木獬", "#a78bfa", 333), ("牛", "金牛", "#a78bfa", 346), ("女", "土蝠", "#a78bfa", 359),
        ("虚", "日鼠", "#a78bfa", 12),  ("危", "月燕", "#a78bfa", 25),  ("室", "火猪", "#a78bfa", 38),  ("壁", "水㺄", "#a78bfa", 51),
    ]

    for name, animal, color, deg_pos in XIU_28:
        cart_deg = (270 - deg_pos) % 360
        rad = math.radians(cart_deg)
        x = 11.55 * math.cos(rad)
        y = 11.55 * math.sin(rad)
        # 宿名
        ax.text(x, y, name, fontsize=8.8, color='#ef4444', ha='center', va='center', fontweight='heavy')
        # 宿线分割微线
        lx1 = 10.9 * math.cos(rad)
        ly1 = 10.9 * math.sin(rad)
        lx2 = 12.25 * math.cos(rad)
        ly2 = 12.25 * math.sin(rad)
        ax.plot([lx1, lx2], [ly1, ly2], color='#78350f', linewidth=0.6, linestyle=':')

    # 绘制二十四节气圆环 (中层环带)
    JIEQI_24 = [
        ("冬至", 0),   ("小寒", 15),  ("大寒", 30),  ("立春", 45),  ("雨水", 60),  ("惊蛰", 75),
        ("春分", 90),  ("清明", 105), ("谷雨", 120), ("立夏", 135), ("小满", 150), ("芒种", 165),
        ("夏至", 180), ("小暑", 195), ("大暑", 210), ("立秋", 225), ("处暑", 240), ("白露", 255),
        ("秋分", 270), ("寒露", 285), ("霜降", 300), ("立冬", 315), ("小雪", 330), ("大雪", 345)
    ]

    for jq_name, jq_deg in JIEQI_24:
        cart_deg = (270 - jq_deg) % 360
        rad = math.radians(cart_deg)
        x = 10.25 * math.cos(rad)
        y = 10.25 * math.sin(rad)
        
        # 二分二至高亮不同颜色
        if jq_name in ["冬至", "夏至"]:
            jq_col = '#f43f5e'
            fsize = 8.8
            fweight = 'bold'
        elif jq_name in ["春分", "秋分"]:
            jq_col = '#38bdf8'
            fsize = 8.8
            fweight = 'bold'
        elif jq_name.startswith("立"):
            jq_col = '#34d399'
            fsize = 7.6
            fweight = 'bold'
        else:
            jq_col = '#cbd5e1'
            fsize = 7.2
            fweight = 'normal'
            
        # 优化文字朝向：使所有文字便于平视阅读（角度在 90~270 间进行 180 度翻转）
        rot = cart_deg - 90
        if 90 < cart_deg <= 270:
            rot += 180
            
        ax.text(x, y, jq_name, fontsize=fsize, color=jq_col, ha='center', va='center',
                rotation=rot, rotation_mode='anchor', fontweight=fweight)
        
        # 节气分割放射线
        sx1 = 9.6 * math.cos(rad)
        sy1 = 9.6 * math.sin(rad)
        sx2 = 10.9 * math.cos(rad)
        sy2 = 10.9 * math.sin(rad)
        ax.plot([sx1, sx2], [sy1, sy2], color='#334155', linewidth=0.8)

    # -------------------------------------------------------------
    # 第二层：正中易矩方盘 (地盘十二辰与十二辟卦)
    # -------------------------------------------------------------
    # 易矩正方盘边界 (与天元大圆精准相交契合)
    BOX_HALF = 7.2  # 方盘半宽，总边长 14.4
    CELL_SIZE = BOX_HALF * 2 / 4.0  # 4x4 网格，每格大小 3.6
    
    # 绘制外层方形框底色
    outer_box_rect = patches.Rectangle((-BOX_HALF, -BOX_HALF), BOX_HALF * 2, BOX_HALF * 2,
                                       linewidth=3.0, edgecolor='#d97706', facecolor='#0f172a', alpha=0.88, zorder=2)
    ax.add_patch(outer_box_rect)
    
    # 绘制天圆地方切线对角十字与四维轴线
    ax.plot([-BOX_HALF, BOX_HALF], [-BOX_HALF, BOX_HALF], color='#b45309', linestyle='--', linewidth=0.8, alpha=0.5, zorder=2)
    ax.plot([-BOX_HALF, BOX_HALF], [BOX_HALF, -BOX_HALF], color='#b45309', linestyle='--', linewidth=0.8, alpha=0.5, zorder=2)

    # 12 个地盘方格定义（与用户上传图 100% 对应）
    # 格式: (col, row, branch, month, hexagram_name, yao_code_6, element_color)
    # yao_code_6: 从初爻到上爻，1为阳，0为阴
    DI_PAN_CELLS = [
        # 上边一行 (从左至右: 巳, 午, 未, 申)
        (0, 3, "巳", "四月", "乾为天",   "111111", "#ef4444", "【地户】巽方"),
        (1, 3, "午", "五月", "天风姤",   "011111", "#ef4444", "一阴生·夏至"),
        (2, 3, "未", "六月", "天山遁",   "001111", "#f59e0b", "二阴长"),
        (3, 3, "申", "七月", "天地否",   "000111", "#fbbf24", "【人门】坤方"),
        # 右边两格 (从上至下: 酉, 戌)
        (3, 2, "酉", "八月", "风地观",   "000011", "#fbbf24", "四阴盛"),
        (3, 1, "戌", "九月", "山地剥",   "000001", "#f59e0b", "五阴逼阳"),
        # 下边一行 (从右至左: 亥, 子, 丑, 寅)
        (3, 0, "亥", "十月", "坤为地",   "000000", "#60a5fa", "【天门】乾方"),
        (2, 0, "子", "十一月", "地雷复", "100000", "#60a5fa", "一阳生·冬至"),
        (1, 0, "丑", "十二月", "地泽临", "110000", "#f59e0b", "二阳长"),
        (0, 0, "寅", "正月", "地天泰",   "111000", "#10b981", "【鬼门】艮方"),
        # 左边两格 (从下至上: 卯, 辰)
        (0, 1, "卯", "二月", "雷天大壮", "111100", "#10b981", "四阳盛"),
        (0, 2, "辰", "三月", "泽天夬",   "111110", "#f59e0b", "五阳决阴"),
    ]

    for col, row, branch, month, hex_name, yao_code, elem_col, note in DI_PAN_CELLS:
        # 格子左下角坐标
        cx = -BOX_HALF + col * CELL_SIZE
        cy = -BOX_HALF + row * CELL_SIZE
        center_x = cx + CELL_SIZE / 2.0
        center_y = cy + CELL_SIZE / 2.0
        
        # 单元格边框与半透明填充
        cell_rect = patches.Rectangle((cx, cy), CELL_SIZE, CELL_SIZE,
                                      linewidth=1.5, edgecolor='#38bdf8', facecolor='#1e293b', alpha=0.92, zorder=3)
        ax.add_patch(cell_rect)
        
        # 格内金框小饰边
        inner_sub_rect = patches.Rectangle((cx + 0.12, cy + 0.12), CELL_SIZE - 0.24, CELL_SIZE - 0.24,
                                           linewidth=0.6, edgecolor='#b45309', fill=False, linestyle='-', zorder=3)
        ax.add_patch(inner_sub_rect)

        # 1. 地支大字 (顶部显著)
        ax.text(center_x, cy + CELL_SIZE * 0.76, branch, fontsize=20, color=elem_col,
                ha='center', va='center', fontweight='bold', zorder=4)
        
        # 2. 月建字样 (中部)
        ax.text(center_x, cy + CELL_SIZE * 0.52, month, fontsize=10.5, color='#94a3b8',
                ha='center', va='center', fontweight='medium', zorder=4)
        
        # 3. 辟卦名称 (下部)
        ax.text(center_x, cy + CELL_SIZE * 0.28, hex_name, fontsize=11, color='#fef08a',
                ha='center', va='center', fontweight='heavy', zorder=4)

        # 4. 微型六爻卦象图 (在卦名下方紧凑排布 6 根爻线)
        yao_w = 0.95
        yao_h = 0.05
        yao_base_y = cy + CELL_SIZE * 0.09
        for y_idx, bit in enumerate(yao_code):
            yy = yao_base_y + y_idx * 0.075
            if bit == '1':  # 阳爻 (连续线)
                ax.plot([center_x - yao_w/2, center_x + yao_w/2], [yy, yy], color='#eab308', linewidth=1.5, zorder=4)
            else:  # 阴爻 (中断线)
                gap = 0.18
                ax.plot([center_x - yao_w/2, center_x - gap/2], [yy, yy], color='#94a3b8', linewidth=1.5, zorder=4)
                ax.plot([center_x + gap/2, center_x + yao_w/2], [yy, yy], color='#94a3b8', linewidth=1.5, zorder=4)

    # 四门四立核心定位旗标 (天门、地户、鬼门、人门)
    GATE_BADGES = [
        (-BOX_HALF + CELL_SIZE/2, BOX_HALF - 0.28, "【地户·巽】\n物生之府", '#ef4444'),
        (BOX_HALF - CELL_SIZE/2, -BOX_HALF + 0.32, "【天门·乾】\n神归之宅", '#38bdf8'),
        (-BOX_HALF + CELL_SIZE/2, -BOX_HALF + 0.32, "【鬼门·艮】\n万物生发", '#34d399'),
        (BOX_HALF - CELL_SIZE/2, BOX_HALF - 0.28, "【人门·坤】\n收成归藏", '#fbbf24'),
    ]
    for gx, gy, gtext, gcol in GATE_BADGES:
        ax.text(gx, gy, gtext, fontsize=7.2, color=gcol, ha='center', va='center',
                bbox=dict(boxstyle="square,pad=0.2", fc="#020617", ec=gcol, lw=0.8, alpha=0.9), zorder=5)

    # -------------------------------------------------------------
    # 第三层：中央核心天枢区 (北斗七星与易矩九宫大图)
    # -------------------------------------------------------------
    MID_HALF = CELL_SIZE  # 中间 2x2 格，半径为 CELL_SIZE = 3.6
    
    # 中央天极紫微底色
    center_panel = patches.Rectangle((-MID_HALF, -MID_HALF), MID_HALF * 2, MID_HALF * 2,
                                     linewidth=2.0, edgecolor='#eab308', facecolor='#020617', alpha=0.95, zorder=3)
    ax.add_patch(center_panel)

    # 在中央面板背景绘制微弱的 9x9 (八十一大矩) 经纬网格线，暗合“矩出于九九八十一”
    for g_idx in range(1, 9):
        gx = -MID_HALF + g_idx * (MID_HALF * 2 / 9.0)
        gy = -MID_HALF + g_idx * (MID_HALF * 2 / 9.0)
        ax.plot([gx, gx], [-MID_HALF, MID_HALF], color='#d97706', linewidth=0.45, linestyle=':', alpha=0.35, zorder=3)
        ax.plot([-MID_HALF, MID_HALF], [gy, gy], color='#d97706', linewidth=0.45, linestyle=':', alpha=0.35, zorder=3)

    # 中央发光八卦太极中五圆徽
    center_ring = plt.Circle((0, 0), 1.15, fill=True, facecolor='#0f172a', edgecolor='#f59e0b', linewidth=1.5, zorder=4)
    ax.add_patch(center_ring)
    ax.text(0, 0.42, "皇极中五", fontsize=11, color='#fef08a', ha='center', va='center', fontweight='bold', zorder=5)
    ax.text(0, 0.05, "规六十·矩八十一", fontsize=8.0, color='#38bdf8', ha='center', va='center', fontweight='medium', zorder=5)
    ax.text(0, -0.32, "圆出于方 方出于矩", fontsize=7.2, color='#cbd5e1', ha='center', va='center', zorder=5)

    # 绘制北斗七星与天罡斗杓 (完全呼应用户截图中发光连接的七星线)
    # 七星坐标点定义 (天枢、天璇、天玑、天权、玉衡、开阳、摇光)
    DIPPER_STARS = [
        ("天枢", 0.35,  2.15,  8.0),
        ("天璇", -0.95, 1.85,  7.5),
        ("天玑", -0.85, 0.75,  7.5),
        ("天权", 0.45,  1.05,  7.0),
        ("玉衡", 1.55,  0.45,  7.5),
        ("开阳", 2.35, -0.55,  7.5),
        ("摇光", 2.85, -1.95,  8.5)
    ]
    
    # 绘制斗身与斗柄连线
    dipper_xs = [s[1] for s in DIPPER_STARS]
    dipper_ys = [s[2] for s in DIPPER_STARS]
    
    # 斗身闭合四边形: 天枢 -> 天璇 -> 天玑 -> 天权 -> 天枢
    ax.plot([dipper_xs[0], dipper_xs[1], dipper_xs[2], dipper_xs[3], dipper_xs[0]],
            [dipper_ys[0], dipper_ys[1], dipper_ys[2], dipper_ys[3], dipper_ys[0]],
            color='#38bdf8', linewidth=2.0, alpha=0.85, zorder=5)
    # 斗柄折线: 天权 -> 玉衡 -> 开阳 -> 摇光
    ax.plot([dipper_xs[3], dipper_xs[4], dipper_xs[5], dipper_xs[6]],
            [dipper_ys[3], dipper_ys[4], dipper_ys[5], dipper_ys[6]],
            color='#38bdf8', linewidth=2.0, alpha=0.85, zorder=5)

    # 绘制七星实体与金色光晕
    for sname, sx, sy, srad in DIPPER_STARS:
        # 星光光晕
        glow = plt.Circle((sx, sy), srad * 0.04, fill=True, color='#fef08a', alpha=0.25, zorder=5)
        ax.add_patch(glow)
        # 核心亮核
        core = plt.Circle((sx, sy), srad * 0.016, fill=True, facecolor='#ffffff', edgecolor='#eab308', linewidth=1.2, zorder=6)
        ax.add_patch(core)
        # 星名小标
        offset_x = 0.28 if sx >= 0 else -0.32
        offset_y = 0.18
        ax.text(sx + offset_x, sy + offset_y, sname, fontsize=7.0, color='#e0f2fe',
                ha='center', va='center', zorder=6, fontweight='bold')

    # 北极星 (紫微星) 镇守北极
    pole_x, pole_y = -1.85, 2.55
    pole_glow = plt.Circle((pole_x, pole_y), 0.45, fill=True, color='#a855f7', alpha=0.3, zorder=5)
    pole_star = plt.Circle((pole_x, pole_y), 0.16, fill=True, facecolor='#ffffff', edgecolor='#c084fc', linewidth=1.5, zorder=6)
    ax.add_patch(pole_glow)
    ax.add_patch(pole_star)
    ax.text(pole_x, pole_y + 0.35, "紫微极星", fontsize=8.0, color='#e9d5ff', ha='center', va='center', fontweight='bold', zorder=6)
    ax.plot([dipper_xs[1], dipper_xs[0], pole_x], [dipper_ys[1], dipper_ys[0], pole_y], color='#c084fc', linestyle=':', linewidth=1.0, alpha=0.7, zorder=5)

    # -------------------------------------------------------------
    # 第四层：四隅典籍铭文与标题系统
    # -------------------------------------------------------------
    # 顶部尊崇总标题
    ax.text(0, 14.15, "天元周天三百六十度与易矩合璧全景图", fontsize=21, color='#fbbf24',
            ha='center', va='center', fontweight='heavy', zorder=7)
    ax.text(0, -14.15, "《周髀算经》大矩八十一 ·《黄帝内经》天度气数 · 十二消息辟卦 · 二十八宿全景数理",
            fontsize=10.5, color='#94a3b8', ha='center', va='center', fontweight='medium', zorder=7)

    # 四角古典算书考据文辞 (典雅古铜金衬边框)
    INSCRIPTIONS = [
        (-11.5, 11.8, "《周髀算经》圆出于方\n“圆出于方，方出于矩，\n矩出于九九八十一。\n圆以规之，方以矩之。”", '#38bdf8'),
        (11.5, 11.8, "《黄帝内经》天元大纪\n“天以六为节，地以五为制。\n周天三百六十度四分度一，\n日六竟而周甲，气数大周。”", '#f43f5e'),
        (-11.5, -11.8, "《周易·系辞》消息律历\n“阖户谓之坤，辟户谓之乾。\n一阖一辟谓之变，\n往来不穷谓之通。”", '#34d399'),
        (11.5, -11.8, "《皇极经世》规矩同构\n“一元统十二会，\n周天三百六十运。\n冬至子之半，天心无改移，\n天地之本起于中。”", '#fbbf24'),
    ]

    for ix, iy, itext, icol in INSCRIPTIONS:
        ax.text(ix, iy, itext, fontsize=8.2, color='#f1f5f9', ha='center', va='center',
                bbox=dict(boxstyle="round,pad=0.5", fc="#0b1329", ec=icol, lw=1.2, alpha=0.9), zorder=7)

    # 3. 保存图像
    plt.tight_layout()
    plt.savefig(OUTPUT_PATH, dpi=300, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight')
    plt.close(fig)
    print(f"成功生成超高清数理图: {OUTPUT_PATH}")

if __name__ == "__main__":
    create_tianyuan_yiju_diagram()
