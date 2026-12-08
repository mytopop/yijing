"""
《中国古代天球架构与三大时空坐标系模型图》高精度绘制生成器
严格基于梁致堂《易经数理秘笈》《周髀算经》与浑天仪天体力学体系：
1. 天球架构模型 (Celestial Sphere Architecture):
   - 天球透明经纬度网格 (浑天如鸡子)
   - 天轴南北极贯穿 (北极天枢极星 - 南极)
   - 地心太极中黄地核与水平地平面盘 (Horizon Plane)
2. 三大天体坐标系 (Three Coordinate Systems):
   - 赤道坐标系 (赤道大圈 0° 基准面, 朱砂红, 专属子午卯酉四正)
   - 黄道坐标系 (黄道大圈 +23.5° 黄赤交角, 翡翠绿, 专属辰戌丑未四季墓土, 二分二至)
   - 白道地平面与天球相交圈 (白道大圈 绕天门地户轴立体倾斜, 冰魄蓝, 专属寅申巳亥四长生, 显明天门地户)
3. 3D 透视深度渲染：
   - 前景实线高亮，背景虚线暗隐，立体浑天层级分明
   - 12 地支星宿微曜晶核与悬浮玉璧铭文
   - 两侧数理考据卡片与全景物理图解
"""

import os
import math
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from matplotlib.path import Path

# 配置中文字体
plt.rcParams['font.sans-serif'] = ['Microsoft YaHei', 'SimHei', 'KaiTi', 'DejaVu Sans']
plt.rcParams['axes.unicode_minus'] = False

OUTPUT_PATH = r"e:\文档\我的文档\易经数理\assets\天球架构三大坐标系模型图.png"

def create_celestial_sphere_model():
    # 1. 严格遵守铁律：先删除同名旧图，确保产物唯一
    if os.path.exists(OUTPUT_PATH):
        try:
            os.remove(OUTPUT_PATH)
        except Exception:
            pass

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)

    # 2. 创建超宽屏高清画布 (18 x 12 英寸, 300 DPI -> 5400 x 3600 像素)
    fig, ax = plt.subplots(figsize=(19.2, 12.0), dpi=300)
    fig.patch.set_facecolor('#060a13')  # 极致深邃宇宙暗空底色
    ax.set_facecolor('#060a13')
    ax.set_aspect('equal')
    ax.axis('off')

    # 设置画布可视范围
    ax.set_xlim(-16.0, 16.0)
    ax.set_ylim(-10.0, 10.0)

    # 背景微弱星辰散点
    np.random.seed(108)
    bg_x = np.random.uniform(-16.0, 16.0, 360)
    bg_y = np.random.uniform(-10.0, 10.0, 360)
    bg_sizes = np.random.uniform(0.3, 2.2, 360)
    bg_alphas = np.random.uniform(0.12, 0.45, 360)
    for bx, by, bs, ba in zip(bg_x, bg_y, bg_sizes, bg_alphas):
        ax.scatter(bx, by, s=bs, color='#e0f2fe', alpha=ba, edgecolors='none', zorder=1)

    # -------------------------------------------------------------
    # 3. 三维透视投影数学引擎
    # -------------------------------------------------------------
    # 天球半径
    R = 5.6
    # 观察视角：仰角 20度，方位角 -50度
    elev = math.radians(22.0)
    azim = math.radians(-48.0)

    # 观察矩阵 (旋转后: X向右, Y向上, Z指向屏幕外)
    # Rz(azim) * Rx(elev)
    cos_el, sin_el = math.cos(elev), math.sin(elev)
    cos_az, sin_az = math.cos(azim), math.sin(azim)

    def project_3d(x, y, z):
        """将 3D (x,y,z) 坐标旋转投影到 2D 平面 (px, py) 与景深 depth"""
        # 先绕 Z 轴旋转方位角 azim
        x1 = x * cos_az - y * sin_az
        y1 = x * sin_az + y * cos_az
        z1 = z

        # 再绕 X 轴旋转仰角 elev (俯仰)
        x2 = x1
        y2 = y1 * sin_el + z1 * cos_el
        depth = y1 * cos_el - z1 * sin_el # 景深：depth > 0 为前半球前景，< 0 为后半球背景

        # 中心偏移（将 3D 天球模型居中偏左一点，为右侧留出考据卡片空间）
        CENTER_OFFSET_X = -1.2
        CENTER_OFFSET_Y = -0.1
        return x2 + CENTER_OFFSET_X, y2 + CENTER_OFFSET_Y, depth

    # 天门-地户轴单位向量 (东南地户巳约 -60°/300°, 西北天门亥约 120°)
    # 东南巳: x = cos(-60°)=0.5, y = sin(-60°)=-0.866
    # 西北亥: x = cos(120°)=-0.5, y = sin(120°)=0.866
    rad_tianmen = math.radians(120.0)
    axis_dh = np.array([math.cos(rad_tianmen), math.sin(rad_tianmen), 0.0])
    axis_dh = axis_dh / np.linalg.norm(axis_dh)

    def rodrigues_rot(v, k, theta_rad):
        """罗德里格旋转公式：向量 v 绕单位轴 k 旋转 theta_rad"""
        cos_t = math.cos(theta_rad)
        sin_t = math.sin(theta_rad)
        return v * cos_t + np.cross(k, v) * sin_t + k * np.dot(k, v) * (1.0 - cos_t)

    # -------------------------------------------------------------
    # 4. 绘制天球透明经纬线骨架 (浑天球体)
    # -------------------------------------------------------------
    cx0, cy0, _ = project_3d(0, 0, 0)

    # 天球外轮廓大圆光晕
    sphere_glow = plt.Circle((cx0, cy0), R * 1.01, fill=True, facecolor='#0b1528', edgecolor='#38bdf8',
                             linewidth=1.4, linestyle=':', alpha=0.35, zorder=2)
    ax.add_patch(sphere_glow)

    # 绘制经线圈 (每隔 30 度一条)
    for m_deg in range(0, 180, 30):
        m_rad = math.radians(m_deg)
        meridian_pts = []
        for lat_deg in range(-90, 91, 5):
            lat_rad = math.radians(lat_deg)
            x = R * math.cos(lat_rad) * math.cos(m_rad)
            y = R * math.cos(lat_rad) * math.sin(m_rad)
            z = R * math.sin(lat_rad)
            meridian_pts.append(project_3d(x, y, z))

        # 区分前景与背景
        for i in range(len(meridian_pts) - 1):
            p1 = meridian_pts[i]
            p2 = meridian_pts[i+1]
            avg_depth = (p1[2] + p2[2]) / 2.0
            if avg_depth >= 0:
                ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color='#1e3a8a', linewidth=0.6, linestyle='-', alpha=0.35, zorder=3)
            else:
                ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color='#172554', linewidth=0.45, linestyle=':', alpha=0.2, zorder=2)

    # 绘制纬线圈 (±30°, ±60°)
    for lat_deg in [-60, -30, 30, 60]:
        lat_rad = math.radians(lat_deg)
        r_lat = R * math.cos(lat_rad)
        z_lat = R * math.sin(lat_rad)
        par_pts = []
        for lon_deg in range(0, 361, 5):
            lon_rad = math.radians(lon_deg)
            x = r_lat * math.cos(lon_rad)
            y = r_lat * math.sin(lon_rad)
            par_pts.append(project_3d(x, y, z_lat))

        for i in range(len(par_pts) - 1):
            p1 = par_pts[i]
            p2 = par_pts[i+1]
            avg_depth = (p1[2] + p2[2]) / 2.0
            if avg_depth >= 0:
                ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color='#1e3a8a', linewidth=0.55, linestyle='-', alpha=0.35, zorder=3)
            else:
                ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color='#172554', linewidth=0.4, linestyle=':', alpha=0.18, zorder=2)

    # -------------------------------------------------------------
    # 5. 绘制地心太极中黄地核与地平基准面盘 (Horizon Plane)
    # -------------------------------------------------------------
    # 地平基准面盘 (Horizon Plane):
    # 这是理解“白道地平面与天球相交圈”的关键纽带！
    # 地平盘向外延伸与天球相交，在球心呈现地平面基准
    horizon_disk_r = 2.4
    h_theta = np.linspace(0, 2*np.pi, 120)
    h_pts = []
    for th in h_theta:
        hx = horizon_disk_r * math.cos(th)
        hy = horizon_disk_r * math.sin(th)
        # 地平面平行于白道倾斜面
        v_h = np.array([hx, hy, 0.0])
        v_rot = rodrigues_rot(v_h, axis_dh, math.radians(18.0))
        h_pts.append(project_3d(v_rot[0], v_rot[1], v_rot[2]))

    h_poly_x = [p[0] for p in h_pts]
    h_poly_y = [p[1] for p in h_pts]
    ax.fill(h_poly_x, h_poly_y, facecolor='#0284c7', alpha=0.18, zorder=4)
    ax.plot(h_poly_x, h_poly_y, color='#38bdf8', linewidth=1.2, linestyle='--', alpha=0.65, zorder=4)

    # 地平十字网格与“地平基准盘”标识
    for frac in [0.4, 0.7]:
        f_pts = [project_3d(*rodrigues_rot(np.array([horizon_disk_r*frac*math.cos(t), horizon_disk_r*frac*math.sin(t), 0.0]), axis_dh, math.radians(18.0))) for t in h_theta]
        ax.plot([p[0] for p in f_pts], [p[1] for p in f_pts], color='#0284c7', linewidth=0.5, linestyle=':', alpha=0.4, zorder=4)

    # 地心太极中黄地核 (Terra Core)
    earth_r = 0.55
    ax.scatter([cx0], [cy0], s=380, color='#1e3a8a', edgecolor='#fbbf24', linewidth=2.0, zorder=12)
    # 太极阴阳微标
    ax.scatter([cx0], [cy0], s=90, color='#fef08a', zorder=13)
    ax.text(cx0, cy0 - 0.78, "【地心·太极】\n中黄居中 · 观测者原点", fontsize=8.5, color='#fef08a',
            ha='center', va='top', fontweight='bold', zorder=15,
            bbox=dict(boxstyle="square,pad=0.25", fc="#090d16", ec="#d97706", lw=0.9, alpha=0.9))

    # 地平盘引线标注
    hp_edge = project_3d(*rodrigues_rot(np.array([horizon_disk_r, 0, 0]), axis_dh, math.radians(18.0)))
    ax.annotate("地平面 (观测者地平基准面)\n向外延伸切出【白道相交大圈】",
                xy=(hp_edge[0], hp_edge[1]), xytext=(hp_edge[0] + 1.8, hp_edge[1] - 0.9),
                arrowprops=dict(arrowstyle="->", color='#38bdf8', lw=1.2),
                fontsize=8.5, color='#bae6fd', fontweight='bold', zorder=15,
                bbox=dict(boxstyle="round,pad=0.3", fc="#082f49", ec="#0284c7", lw=1.0, alpha=0.95))

    # -------------------------------------------------------------
    # 6. 绘制南北天轴 (天极中轴与紫微北极星)
    # -------------------------------------------------------------
    pole_len = R * 1.35
    sp_top = project_3d(0, 0, pole_len)
    sp_bot = project_3d(0, 0, -pole_len * 0.9)

    # 天轴虚实结合绘制 (被地平面穿过的效果)
    ax.plot([cx0, sp_top[0]], [cy0, sp_top[1]], color='#fde047', linestyle='--', linewidth=2.4, alpha=0.9, zorder=10)
    ax.plot([sp_bot[0], cx0], [sp_bot[1], cy0], color='#ca8a04', linestyle=':', linewidth=1.8, alpha=0.6, zorder=3)

    # 天北极与北极星 (紫微极星)
    ax.scatter([sp_top[0]], [sp_top[1]], s=320, color='#ffffff', edgecolor='#eab308', linewidth=2.8, zorder=16)
    ax.scatter([sp_top[0]], [sp_top[1]], s=800, color='#fef08a', alpha=0.25, zorder=15)
    ax.text(sp_top[0], sp_top[1] + 0.45, "★ 天北极 · 北极星 (紫微极星)\n天道旋转枢纽 · 赤经经度归汇处",
            fontsize=10.0, color='#fef08a', ha='center', va='bottom', fontweight='bold', zorder=16,
            bbox=dict(boxstyle="round,pad=0.3", fc="#090d16", ec="#facc15", lw=1.2, alpha=0.95))

    # 天南极
    ax.text(sp_bot[0], sp_bot[1] - 0.35, "天南极 (天轴下端)", fontsize=8.5, color='#94a3b8',
            ha='center', va='top', zorder=10)

    # -------------------------------------------------------------
    # 7. 绘制三大时空坐标系主大圈 (分层渲染前景与背景)
    # -------------------------------------------------------------
    # 辅助绘制圆环函数 (支持前景实线与背景虚线深度剔除)
    def draw_celestial_ring(point_generator, color_hex, label_title, lw=3.2, z_front=6, z_back=2):
        n_samples = 360
        thetas = np.linspace(0, 2*np.pi, n_samples, endpoint=True)
        pts = [project_3d(*point_generator(th)) for th in thetas]

        # 逐段按景深绘制
        for i in range(len(pts) - 1):
            p1, p2 = pts[i], pts[i+1]
            avg_depth = (p1[2] + p2[2]) / 2.0
            if avg_depth >= 0:
                ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color=color_hex, linewidth=lw, linestyle='-', alpha=0.95, zorder=z_front)
            else:
                ax.plot([p1[0], p2[0]], [p1[1], p2[1]], color=color_hex, linewidth=lw * 0.65, linestyle='--', alpha=0.32, zorder=z_back)

    # (1) 赤道坐标系大圈 (天道·水平 0° 基准面)
    def gen_equator(th):
        return R * math.cos(th), R * math.sin(th), 0.0
    draw_celestial_ring(gen_equator, '#ef4444', "赤道大圈", lw=3.6, z_front=7, z_back=2)

    # (2) 黄道坐标系大圈 (地道·绕春分-秋分 X 轴倾斜 23.5°)
    rad_ecliptic = math.radians(23.5)
    cos_ec, sin_ec = math.cos(rad_ecliptic), math.sin(rad_ecliptic)
    def gen_ecliptic(th):
        # 原点在 X 轴上为春分卯(th=0)与秋分酉(th=pi)
        x = R * math.cos(th)
        y = R * math.sin(th) * cos_ec
        z = R * math.sin(th) * sin_ec
        return x, y, z
    draw_celestial_ring(gen_ecliptic, '#22c55e', "黄道大圈", lw=3.6, z_front=7, z_back=2)

    # (3) 白道坐标系大圈 (人道/万物·地平面与天球相交圈)
    # 核心几何：绕天门-地户轴 (巳-亥轴) 立体旋转 18°，展现地平大圈向天球延展相交
    rad_lunar = math.radians(18.0)
    def gen_lunar(th):
        # 基础向量
        v0 = np.array([R * math.cos(th), R * math.sin(th), 0.0])
        # 绕天门地户轴旋转
        v_rot = rodrigues_rot(v0, axis_dh, rad_lunar)
        return v_rot[0], v_rot[1], v_rot[2]
    draw_celestial_ring(gen_lunar, '#38bdf8', "白道地平相交大圈", lw=3.6, z_front=8, z_back=2)

    # -------------------------------------------------------------
    # 8. 绘制十二地支星宿节点与浑天星曜玉璧
    # -------------------------------------------------------------
    # 严格按照易经数理秘笈与三大坐标系归属定义：
    # 赤道四正 (rem 1): 子(0), 卯(3), 午(6), 酉(9)
    # 黄道四墓 (rem 2): 丑(1), 辰(4), 未(7), 戌(10)
    # 白道四维 (rem 0): 寅(2), 巳(5), 申(8), 亥(11)
    BRANCH_DEFS = [
        # (idx, name, sys_name, color, base_angle_deg, desc_text)
        # 子位：正北，赤道 90°
        (0,  "子", "赤道(天)",   "#ef4444", 90.0,  "【子位·正北】赤道四正\n冬至一阳生 · 10⁴家人卦"),
        # 丑位：黄道，60°
        (1,  "丑", "黄道(地)",   "#22c55e", 60.0,  "【丑位·东北】黄道四墓\n地辟于丑 · 四季墓土"),
        # 寅位：白道，30° (万物萌发，鬼门)
        (2,  "寅", "白道(万物)", "#38bdf8", 30.0,  "【寅位·鬼门】白道四维\n三生万物 · 少阳生发"),
        # 卯位：正东，赤道 0° (春分点)
        (3,  "卯", "赤道(天)",   "#ef4444", 0.0,   "【卯位·正东】赤道四正\n春分二分之节 · 10³大过卦"),
        # 辰位：东南，黄道 330°
        (4,  "辰", "黄道(地)",   "#22c55e", 330.0, "【辰位·东南】黄道四墓\n春暮季土 · 阳气升腾"),
        # 巳位：东南，白道 300° (地户枢纽)
        (5,  "巳", "白道(万物)", "#38bdf8", 300.0, "【巳位·地户】白道极纽\n巽宫地户 · 阴阳生化之门"),
        # 午位：正南，赤道 270° (夏至点)
        (6,  "午", "赤道(天)",   "#ef4444", 270.0, "【午位·正南】赤道四正\n夏至一阴萌 · 10²临卦"),
        # 未位：西南，黄道 240° (圭表测影基准)
        (7,  "未", "黄道(地)",   "#22c55e", 240.0, "【未位·西南】黄道四墓\n夏秋之交 · 立八尺圭表测影"),
        # 申位：西南，白道 210° (人门枢纽)
        (8,  "申", "白道(万物)", "#38bdf8", 210.0, "【申位·人门】白道四维\n坤宫人门 · 老阳大矩立极"),
        # 酉位：正西，赤道 180° (秋分点)
        (9,  "酉", "赤道(天)",   "#ef4444", 180.0, "【酉位·正西】赤道四正\n秋分日落之门 · 10¹履卦"),
        # 戌位：西北，黄道 150°
        (10, "戌", "黄道(地)",   "#22c55e", 150.0, "【戌位·西北】黄道四墓\n秋冬之交 · 归藏纳物"),
        # 亥位：西北，白道 120° (天门枢纽)
        (11, "亥", "白道(万物)", "#38bdf8", 120.0, "【亥位·天门】白道极纽\n乾宫天门 · 神归之宅·终死锁"),
    ]

    branch_proj_cache = {}

    for idx, name, sys_name, col, deg_ang, desc in BRANCH_DEFS:
        rad_ang = math.radians(deg_ang)
        if sys_name == "赤道(天)":
            x3d, y3d, z3d = gen_equator(rad_ang)
        elif sys_name == "黄道(地)":
            x3d, y3d, z3d = gen_ecliptic(rad_ang)
        else: # 白道(万物)
            x3d, y3d, z3d = gen_lunar(rad_ang)

        px, py, depth = project_3d(x3d, y3d, z3d)
        branch_proj_cache[name] = {
            "px": px, "py": py, "depth": depth, "name": name,
            "sys": sys_name, "col": col, "desc": desc
        }

        # 绘制从地心到地支节点的射束虚线
        ray_alpha = 0.45 if depth >= 0 else 0.18
        ray_ls = '-' if depth >= 0 else ':'
        ax.plot([cx0, px], [cy0, py], color=col, linewidth=0.9, linestyle=ray_ls, alpha=ray_alpha, zorder=4)

        # 绘制星宿亮核
        node_z = 14 if depth >= 0 else 4
        node_size = 280 if depth >= 0 else 140
        ax.scatter([px], [py], s=node_size, color=col, edgecolor='#ffffff', linewidth=2.0 if depth>=0 else 1.0, zorder=node_z)
        if depth >= 0:
            ax.scatter([px], [py], s=node_size * 2.2, color=col, alpha=0.3, zorder=node_z - 1)

    # -------------------------------------------------------------
    # 9. 地支徽标与引线智能排版 (左右对称布局，确保文字清晰不重叠)
    # -------------------------------------------------------------
    # 针对 12 个地支计算最佳引线框位置 (tx, ty, ha, va)
    LABEL_PLACEMENTS = {
        # 上部与天北极周边
        "子": (-1.2, 5.2,  'center', 'bottom'),
        "丑": (2.2,  4.2,  'left',   'bottom'),
        "亥": (-4.6, 4.2,  'right',  'bottom'),
        # 右侧 (偏黄道/东向)
        "寅": (4.6,  2.2,  'left',   'center'),
        "卯": (5.0,  0.2,  'left',   'center'),
        "辰": (4.4,  -1.8, 'left',   'center'),
        "巳": (3.5,  -3.6, 'left',   'top'),
        # 下部
        "午": (-1.2, -4.9, 'center', 'top'),
        # 左侧 (偏白道/西向)
        "未": (-3.8, -3.8, 'right',  'top'),
        "申": (-4.8, -2.0, 'right',  'center'),
        "酉": (-5.2, -0.1, 'right',  'center'),
        "戌": (-4.8, 1.9,  'right',  'center'),
    }

    for bname, data in branch_proj_cache.items():
        px, py = data["px"], data["py"]
        tx, ty, ha, va = LABEL_PLACEMENTS[bname]

        # 弯折引线
        line_col = data["col"]
        ax.annotate("", xy=(px, py), xycoords='data',
                    xytext=(tx, ty), textcoords='data',
                    arrowprops=dict(arrowstyle="-|>", color=line_col, lw=1.2, alpha=0.75,
                                    mutation_scale=9),
                    zorder=12)

        # 徽标框卡片
        if bname in ["巳", "亥"]: # 天门地户特显
            bg_card = '#082f49' if data["sys"]=="白道(万物)" else '#0f172a'
            border_c = '#38bdf8'
            font_w = 'heavy'
            fsize = 8.8
        elif data["sys"] == "赤道(天)":
            bg_card = '#450a0a'
            border_c = '#ef4444'
            font_w = 'bold'
            fsize = 8.5
        else: # 黄道
            bg_card = '#052e16'
            border_c = '#22c55e'
            font_w = 'bold'
            fsize = 8.5

        ax.text(tx, ty, data["desc"], fontsize=fsize, color='#f8fafc', ha=ha, va=va,
                fontweight=font_w, zorder=16,
                bbox=dict(boxstyle='round,pad=0.35', facecolor=bg_card, edgecolor=border_c, alpha=0.92, lw=1.4))

    # -------------------------------------------------------------
    # 10. 天门地户立体连接大轴 (东南巳 - 西北亥 贯通线)
    # -------------------------------------------------------------
    p_si = branch_proj_cache["巳"]
    p_hai = branch_proj_cache["亥"]
    ax.plot([p_si["px"], p_hai["px"]], [p_si["py"], p_hai["py"]],
            color='#38bdf8', linewidth=2.0, linestyle='-.', alpha=0.85, zorder=9)
    # 轴心微标
    mid_tian_x = (p_si["px"] + p_hai["px"]) / 2.0
    mid_tian_y = (p_si["py"] + p_hai["py"]) / 2.0
    ax.text(mid_tian_x - 0.25, mid_tian_y + 0.35, "【天门-地户立体通衢轴】\n白道四维旋转枢纽 · 巳亥相冲贯通",
            fontsize=8.0, color='#bae6fd', ha='center', va='bottom', fontweight='bold', zorder=15,
            bbox=dict(boxstyle="square,pad=0.2", fc="#082f49", ec="#38bdf8", lw=0.9, alpha=0.9))

    # -------------------------------------------------------------
    # 11. 右侧古典考据文献与数理机制卡片系统 (高密度专业解构)
    # -------------------------------------------------------------
    CARD_LEFT = 7.1
    CARD_WIDTH = 8.4

    # 辅助卡片绘制函数
    def draw_info_panel(top_y, height, title, subtitle, items, border_hex, bg_hex):
        rect = patches.FancyBboxPatch((CARD_LEFT, top_y - height), CARD_WIDTH, height,
                                      boxstyle="round,pad=0.2,rounding_size=0.35",
                                      linewidth=1.6, edgecolor=border_hex, facecolor=bg_hex, alpha=0.94, zorder=10)
        ax.add_patch(rect)

        # 标题与副标
        ax.text(CARD_LEFT + 0.35, top_y - 0.42, title, fontsize=12.5, color=border_hex, fontweight='heavy', zorder=11)
        ax.text(CARD_LEFT + 0.35, top_y - 0.82, subtitle, fontsize=8.8, color='#94a3b8', fontweight='medium', zorder=11)

        # 分割线
        ax.plot([CARD_LEFT + 0.35, CARD_LEFT + CARD_WIDTH - 0.35], [top_y - 1.02, top_y - 1.02],
                color=border_hex, linewidth=0.7, linestyle=':', alpha=0.6, zorder=11)

        # 内容条目
        cur_y = top_y - 1.35
        for it in items:
            ax.text(CARD_LEFT + 0.35, cur_y, it, fontsize=8.2, color='#f1f5f9', ha='left', va='top', zorder=11)
            cur_y -= 0.44

    # 卡片 1：赤道坐标系 (天)
    eq_items = [
        "· 几何基准：天球 0° 水平基准大圆，与天轴垂直正交",
        "· 天道象征：代表天球赤道与恒星背景周日视运动（昼夜更替）",
        "· 专属地支：【子·午·卯·酉】四正位（90° 相互垂直十字）",
        "· 象数归宿：天一、天四、天七，太阳 10ⁿ 幂次永恒闭锁于此",
        "· 算经密码：10¹履(酉) -> 10²临(午) -> 10³大过(卯) -> 10⁴家人(子) 逆转循环",
    ]
    draw_info_panel(8.8, 3.8, "① 赤道坐标系【天道赤道大圈】(赤色)", "0° 水平基准面 ｜ 专属子午卯酉四正 ｜ 太阳周日视运动",
                    eq_items, '#ef4444', '#1f0a0a')

    # 卡片 2：黄道坐标系 (地)
    ec_items = [
        "· 几何交角：天球大倾斜环，相对天球赤道倾斜 +23.5° 黄赤交角",
        "· 地纪象征：太阳在二十八宿背景中的周年视运动（四季寒暑循环）",
        "· 专属地支：【辰·戌·丑·未】四季墓土（地承万象之承载位）",
        "· 二分二至：交赤道于春分(卯)、秋分(酉)；极顶于夏至(午)、冬至(子)",
        "· 算经密码：未位立八尺圭表测影，定二十四节气七十二候物候律",
    ]
    draw_info_panel(4.7, 3.8, "② 黄道坐标系【地纪黄道大圈】(绿色)", "+23.5° 黄赤交角 ｜ 专属辰戌丑未四季 ｜ 太阳周年视运动",
                    ec_items, '#22c55e', '#062012')

    # 卡片 3：白道地平面与天球相交圈 (人/万物)
    lu_items = [
        "· 几何本源：地平面向外无限延展与天球相交切出的【白道相交大圈】",
        "· 生化象征：月相朔望盈亏流转与人物生命气血生化之通衢大网",
        "· 专属地支：【寅·申·巳·亥】四生四绝（四维四立之位）",
        "· 天门地户：巳为地户（东南·万物萌生之府），亥为天门（西北·神归之宅）",
        "· 算经密码：步长为 3 呈现四步闭环(寅->巳->申->亥)，乘方于寅申对极振荡",
    ]
    draw_info_panel(0.6, 3.8, "③ 白道坐标系【地平天球相交圈】(天青色)", "白道地平面与天球相交大圈 ｜ 专属寅申巳亥四极 ｜ 万物气血通衢",
                    lu_items, '#38bdf8', '#062035')

    # 卡片 4：底层数理哲学大统 (易矩与天球同构)
    phi_items = [
        "· 天圆地方算理：“圆出于方，方出于矩，矩出于九九八十一”",
        "· 规矩相涵：规六十以纪天（六十甲子周天度），矩八十一以纪地（洛书大方阵）",
        "· 医易同源：人体十二经络与气血流注，与三大坐标系空间齿轮 100% 严密同构！",
    ]
    draw_info_panel(-3.5, 2.6, "★ 浑天易矩同构大律 (《易经数理秘笈》核心)", "三才定位 ｜ 规六十·矩八十一 ｜ 离散几何与连续天体完美咬合",
                    phi_items, '#fbbf24', '#1f1604')

    # -------------------------------------------------------------
    # 12. 顶部主标题与底部权威图例横幅
    # -------------------------------------------------------------
    # 顶部主标题 (居中大字)
    ax.text(-1.2, 9.45, "中国上古浑天架构与三大时空坐标系拓扑模型", fontsize=22, color='#f8fafc',
            ha='center', va='center', fontweight='heavy')
    ax.text(-1.2, 8.85, "—— 揭示白道为地平面与天球相交圈 · 赤道/黄道/白道咬合与十二地支空间拓扑真谛",
            fontsize=11.5, color='#cbd5e1', ha='center', va='center', fontweight='medium')

    # 底部横幅全景总结
    foot_rect = patches.FancyBboxPatch((-15.2, -9.6), 30.4, 1.25,
                                      boxstyle="round,pad=0.2,rounding_size=0.25",
                                      linewidth=1.2, edgecolor='#334155', facecolor='#090f1d', alpha=0.96, zorder=20)
    ax.add_patch(foot_rect)

    summary_text = (
        "【数理大统总结】：赤道（朱砂红·0°基准面·子午卯酉四正）主天道时间律 ｜ "
        "黄道（翡翠绿·+23.5°交角·辰戌丑未四季）主地纪气候律 ｜ "
        "白道（天青蓝·地平面与天球相交圈·寅申巳亥四极）主万物生灭律\n"
        "三大天体大圈共天地太极之球心，天门亥（西北乾宫）与地户巳（东南巽宫）立体对穿，构筑起中华上古文明最深邃严密的浑天天象与易经数理几何殿堂！"
    )
    ax.text(0, -9.0, summary_text, fontsize=9.2, color='#e2e8f0', ha='center', va='center',
            linespacing=1.45, fontweight='bold', zorder=21)

    # -------------------------------------------------------------
    # 13. 保存高清大图
    # -------------------------------------------------------------
    plt.tight_layout()
    plt.savefig(OUTPUT_PATH, dpi=300, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight')
    plt.close(fig)
    print(f"成功绘制并生成天球架构模型图: {OUTPUT_PATH}")

if __name__ == "__main__":
    create_celestial_sphere_model()
