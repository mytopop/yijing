"""古天文标准天球架构、二十四节气、二十八宿、六十四卦全典与球面三角解算器."""

from __future__ import annotations

import math
from typing import Any

from app.core.math_engine import mod12_branch_index, EARTHLY_BRANCHES

DEFAULT_LATITUDE = 36.0
DEFAULT_LONGITUDE = 112.45
OBLIQUITY_DEG = 23.44

# 二十四节气与《周天360°》卦气九宫对照字典（步长 15 度，0=春分）
SOLAR_TERMS_24: list[dict[str, Any]] = [
    {"idx": 0, "name": "春分", "season": "仲春二月中", "lon": 0, "hexNum": 34, "palace": 1, "palaceName": "坎一宫 (赤标一宫)", "quadrant": "一象限·90°质变初萌", "juDesc": "1矩基数 (1~81)", "gui9": "9 (入坎)", "note": "赤道卯位四正立极，太阳黄经0°，昼夜均平，雷天大壮四阳震奋。"},
    {"idx": 1, "name": "清明", "season": "季春三月节", "lon": 15, "hexNum": 16, "palace": 4, "palaceName": "巽四宫 (赤标四宫)", "quadrant": "一象限·春气生发", "juDesc": "1矩基数 (15~30)", "gui9": "6 (归巽)", "note": "黄经15°，万物洁齐，雷出地奋豫卦之象，风行地中木德旺相。"},
    {"idx": 2, "name": "谷雨", "season": "季春三月中", "lon": 30, "hexNum": 43, "palace": 4, "palaceName": "巽四宫 (赤标四宫)", "quadrant": "一象限·三阳开决", "juDesc": "1矩基数 (30~45)", "gui9": "3 (通震)", "note": "黄经30°进入辰位，泽天夬五阳决一阴，雨生百谷阳气上腾。"},
    {"idx": 3, "name": "立夏", "season": "孟夏四月节", "lon": 45, "hexNum": 14, "palace": 9, "palaceName": "离九宫 (白标九宫)", "quadrant": "一象限·阳气过半", "juDesc": "1矩基数 (45~60)", "gui9": "9 (入离)", "note": "黄经45°巳位前候，火天大有大明中天，夏长火德初显。"},
    {"idx": 4, "name": "小满", "season": "孟夏四月中", "lon": 60, "hexNum": 1, "palace": 6, "palaceName": "乾六宫 (白标六宫)", "quadrant": "一象限·纯阳将极", "juDesc": "1矩基数 (60~75)", "gui9": "6 (入乾)", "note": "黄经60°，乾为天纯阳六爻极盛，物至于此小得盈满。"},
    {"idx": 5, "name": "芒种", "season": "仲夏五月节", "lon": 75, "hexNum": 9, "palace": 7, "palaceName": "兑七宫 (赤标七宫)", "quadrant": "一象限·临近90°质变", "juDesc": "1矩收官 (75~81)", "gui9": "3 (合90)", "note": "黄经75°，风天小畜直承天德，逼近第一象限90°质变极点。"},
    {"idx": 6, "name": "夏至", "season": "仲夏五月中", "lon": 90, "hexNum": 44, "palace": 2, "palaceName": "坤二宫 (黄标二宫)", "quadrant": "二象限·90°质变转折", "juDesc": "2矩展开 (82~162)", "gui9": "9 (一阴生)", "note": "午位正南夏至极顶！赤纬+23.44°极距66.56°，天风姤一阴始生。"},
    {"idx": 7, "name": "小暑", "season": "季夏六月节", "lon": 105, "hexNum": 55, "palace": 9, "palaceName": "离九宫 (白标九宫)", "quadrant": "二象限·盛极明照", "juDesc": "2矩中位 (105~120)", "gui9": "6 (盛德)", "note": "黄经105°，雷火丰日中照天下，火气熏蒸，盛大之极。"},
    {"idx": 8, "name": "大暑", "season": "季夏六月中", "lon": 120, "hexNum": 33, "palace": 8, "palaceName": "艮八宫 (黄标八宫)", "quadrant": "二象限·阴长阳退", "juDesc": "2矩扩展 (120~135)", "gui9": "3 (入艮)", "note": "黄经120°未位四季土，天山遁二阴生而阳气开始收摄。"},
    {"idx": 9, "name": "立秋", "season": "孟秋七月节", "lon": 135, "hexNum": 12, "palace": 2, "palaceName": "坤二宫 (黄标二宫)", "quadrant": "二象限·180°对折前", "juDesc": "2矩递进 (135~150)", "gui9": "9 (天地否)", "note": "黄经135°，天地否三阴三阳平判，金气初肃天地不交而万物转实。"},
    {"idx": 10, "name": "处暑", "season": "孟秋七月中", "lon": 150, "hexNum": 45, "palace": 5, "palaceName": "中五宫 (黄标五宫)", "quadrant": "二象限·中五制衡", "juDesc": "2矩尾段 (150~162)", "gui9": "6 (萃聚)", "note": "黄经150°入戌，泽地萃顺天命而聚万物，中五立极调和寒暑。"},
    {"idx": 11, "name": "白露", "season": "仲秋八月节", "lon": 165, "hexNum": 20, "palace": 5, "palaceName": "中五宫 (黄标五宫)", "quadrant": "二象限·逼近180°", "juDesc": "3矩初启 (163~180)", "gui9": "3 (归中)", "note": "黄经165°，风地观四阴生，阴气凝结为白露。"},
    {"idx": 12, "name": "秋分", "season": "仲秋八月中", "lon": 180, "hexNum": 10, "palace": 2, "palaceName": "坤二宫 (黄标二宫)", "quadrant": "三象限·180°直径对折", "juDesc": "3矩展开 (163~243)", "gui9": "9 (180°平)", "note": "酉位正西赤道交点！黄经180°赤经12h，昼夜复归均平，履卦十进制分隔天地。"},
    {"idx": 13, "name": "寒露", "season": "季秋九月节", "lon": 195, "hexNum": 36, "palace": 7, "palaceName": "兑七宫 (赤标七宫)", "quadrant": "三象限·阳气入地", "juDesc": "3矩演化 (195~210)", "gui9": "6 (明夷)", "note": "黄经195°，地火明夷明入地中，日照转短寒气逼近。"},
    {"idx": 14, "name": "霜降", "season": "季秋九月中", "lon": 210, "hexNum": 23, "palace": 8, "palaceName": "艮八宫 (黄标八宫)", "quadrant": "三象限·五阴剥落", "juDesc": "3矩深潜 (210~225)", "gui9": "3 (山地剥)", "note": "黄经210°戌位季秋墓土，山地剥五阴极盛，霜落木脱。"},
    {"idx": 15, "name": "立冬", "season": "孟冬十月节", "lon": 225, "hexNum": 2, "palace": 6, "palaceName": "乾六宫 (白标六宫)", "quadrant": "三象限·纯阴归藏", "juDesc": "3矩归藏 (225~243)", "gui9": "9 (坤纯阴)", "note": "黄经225°，坤为地六阴纯极，万物收藏水始冰。"},
    {"idx": 16, "name": "小雪", "season": "孟冬十月中", "lon": 240, "hexNum": 60, "palace": 6, "palaceName": "乾六宫 (白标六宫)", "quadrant": "三象限·天门亥位", "juDesc": "4矩初启 (244~270)", "gui9": "6 (节周天)", "note": "黄经240°入天门亥位，水泽节天地以法律节制无穷气数。"},
    {"idx": 17, "name": "大雪", "season": "仲冬十一月节", "lon": 255, "hexNum": 54, "palace": 3, "palaceName": "震三宫 (白标三宫)", "quadrant": "三象限·临近270°", "juDesc": "4矩深进 (255~270)", "gui9": "3 (归妹)", "note": "黄经255°，逼近冬至极南，天地大义阴阳消长至此极点。"},
    {"idx": 18, "name": "冬至", "season": "仲冬十一月中", "lon": 270, "hexNum": 24, "palace": 1, "palaceName": "坎一宫 (赤标一宫)", "quadrant": "四象限·270°一阳来复", "juDesc": "4矩展开 (244~324)", "gui9": "9 (见天心)", "note": "子位正北冬至极点！赤纬-23.44°极距113.44°，地雷复一阳来复见天地之心。"},
    {"idx": 19, "name": "小寒", "season": "季冬十二月节", "lon": 285, "hexNum": 3, "palace": 3, "palaceName": "震三宫 (白标三宫)", "quadrant": "四象限·阳气暗动", "juDesc": "4矩演化 (285~300)", "gui9": "6 (水雷屯)", "note": "黄经285°，水雷屯刚柔始交而难生，寒气极盛而阳气潜萌。"},
    {"idx": 20, "name": "大寒", "season": "季冬十二月中", "lon": 300, "hexNum": 19, "palace": 8, "palaceName": "艮八宫 (黄标八宫)", "quadrant": "四象限·二阳临进", "juDesc": "4矩收尾 (300~315)", "gui9": "3 (地泽临)", "note": "黄经300°丑位季冬墓土，地泽临二阳生刚浸而长，岁终待春。"},
    {"idx": 21, "name": "立春", "season": "孟春正月节", "lon": 315, "hexNum": 11, "palace": 3, "palaceName": "震三宫 (白标三宫)", "quadrant": "四象限·三阳开泰", "juDesc": "4矩324极 (315~324)", "gui9": "9 (交泰)", "note": "黄经315°寅位少阳立极，地天泰小往大来天地交而万物通。"},
    {"idx": 22, "name": "雨水", "season": "孟春正月中", "lon": 330, "hexNum": 5, "palace": 5, "palaceName": "中五宫 (黄标五宫)", "quadrant": "四象限·润物初生", "juDesc": "5矩周圆 (325~345)", "gui9": "6 (水天需)", "note": "黄经330°，水天需饮食生养之道，冰雪消融化为雨水。"},
    {"idx": 23, "name": "惊蛰", "season": "仲春二月节", "lon": 345, "hexNum": 40, "palace": 4, "palaceName": "巽四宫 (赤标四宫)", "quadrant": "四象限·360°大闭环", "juDesc": "周天360°归宗", "gui9": "9 (解甲坼)", "note": "黄经345°逼近春分回归，雷水解雷雨作而百果草木皆甲坼。"},
]

# 二十八星宿距星 J2000 坐标与九州分野字典
MANSIONS_28: list[dict[str, Any]] = [
    {"name": "角", "star": "角宿一(Spica)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 201.30, "dec": -11.16, "span": "十二度", "fenye": "郑地·兖州", "branch": "辰"},
    {"name": "亢", "star": "亢宿一(κ Vir)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 213.22, "dec": -9.87, "span": "九度", "fenye": "郑地·兖州", "branch": "辰"},
    {"name": "氐", "star": "氐宿一(α² Lib)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 222.72, "dec": -16.04, "span": "十六度", "fenye": "郑地·兖州", "branch": "辰"},
    {"name": "房", "star": "房宿一(π Sco)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 239.71, "dec": -26.11, "span": "六度", "fenye": "宋地·豫州", "branch": "卯"},
    {"name": "心", "star": "心宿二(Antares)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 247.35, "dec": -26.43, "span": "六度", "fenye": "宋地·豫州", "branch": "卯"},
    {"name": "尾", "star": "尾宿一(μ¹ Sco)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 253.08, "dec": -38.05, "span": "十九度", "fenye": "燕地·幽州", "branch": "寅"},
    {"name": "箕", "star": "箕宿一(γ Sgr)", "beast": "东方苍龙", "color": "#38bdf8", "ra": 271.45, "dec": -30.42, "span": "十一度", "fenye": "燕地·幽州", "branch": "寅"},
    {"name": "斗", "star": "斗宿一(μ Sgr)", "beast": "北方玄武", "color": "#818cf8", "ra": 281.41, "dec": -26.98, "span": "二十五度", "fenye": "燕地·幽州", "branch": "寅"},
    {"name": "牛", "star": "牛宿一(β Cap)", "beast": "北方玄武", "color": "#818cf8", "ra": 305.25, "dec": -14.78, "span": "七度", "fenye": "吴地·扬州", "branch": "丑"},
    {"name": "女", "star": "女宿一(ε Aqr)", "beast": "北方玄武", "color": "#818cf8", "ra": 311.92, "dec": -9.50, "span": "十一度", "fenye": "吴地·扬州", "branch": "丑"},
    {"name": "虚", "star": "虚宿一(β Aqr)", "beast": "北方玄武", "color": "#818cf8", "ra": 322.89, "dec": -5.57, "span": "九度少弱", "fenye": "齐地·青州", "branch": "子"},
    {"name": "危", "star": "危宿一(α Aqr)", "beast": "北方玄武", "color": "#818cf8", "ra": 326.05, "dec": 9.87, "span": "十六度", "fenye": "齐地·青州", "branch": "子"},
    {"name": "室", "star": "室宿一(α Peg)", "beast": "北方玄武", "color": "#818cf8", "ra": 346.19, "dec": 15.21, "span": "十七度", "fenye": "卫地·并州", "branch": "亥"},
    {"name": "壁", "star": "壁宿一(γ Peg)", "beast": "北方玄武", "color": "#818cf8", "ra": 3.31, "dec": 15.18, "span": "九度", "fenye": "卫地·并州", "branch": "亥"},
    {"name": "奎", "star": "奎宿一(η And)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 14.30, "dec": 23.42, "span": "十六度", "fenye": "鲁地·徐州", "branch": "戌"},
    {"name": "娄", "star": "娄宿一(β Ari)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 28.66, "dec": 20.81, "span": "十二度", "fenye": "鲁地·徐州", "branch": "戌"},
    {"name": "胃", "star": "胃宿一(35 Ari)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 40.83, "dec": 27.71, "span": "十五度", "fenye": "鲁地·徐州", "branch": "戌"},
    {"name": "昴", "star": "昴宿一(17 Tau)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 56.22, "dec": 24.11, "span": "十一度", "fenye": "赵地·冀州", "branch": "酉"},
    {"name": "毕", "star": "毕宿一(ε Tau)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 67.15, "dec": 19.18, "span": "十七度", "fenye": "赵地·冀州", "branch": "酉"},
    {"name": "觜", "star": "觜宿一(λ Ori)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 83.78, "dec": 9.93, "span": "一度", "fenye": "晋地·益州", "branch": "申"},
    {"name": "参", "star": "参宿一(ζ Ori)", "beast": "西方白虎", "color": "#cbd5e1", "ra": 84.05, "dec": -1.94, "span": "十度", "fenye": "晋地·益州", "branch": "申"},
    {"name": "井", "star": "井宿一(μ Gem)", "beast": "南方朱雀", "color": "#f87171", "ra": 95.74, "dec": 22.51, "span": "三十三度", "fenye": "秦地·雍州", "branch": "未"},
    {"name": "鬼", "star": "鬼宿一(θ Cnc)", "beast": "南方朱雀", "color": "#f87171", "ra": 127.90, "dec": 18.09, "span": "二度半", "fenye": "秦地·雍州", "branch": "未"},
    {"name": "柳", "star": "柳宿一(δ Hya)", "beast": "南方朱雀", "color": "#f87171", "ra": 129.41, "dec": 5.71, "span": "十四度", "fenye": "周地·三河", "branch": "午"},
    {"name": "星", "star": "星宿一(α Hya)", "beast": "南方朱雀", "color": "#f87171", "ra": 141.90, "dec": -8.66, "span": "七度", "fenye": "周地·三河", "branch": "午"},
    {"name": "张", "star": "张宿一(υ¹ Hya)", "beast": "南方朱雀", "color": "#f87171", "ra": 147.87, "dec": -14.85, "span": "十七度", "fenye": "周地·三河", "branch": "午"},
    {"name": "翼", "star": "翼宿一(α Crt)", "beast": "南方朱雀", "color": "#f87171", "ra": 164.94, "dec": -18.30, "span": "十九度", "fenye": "楚地·荆州", "branch": "巳"},
    {"name": "轸", "star": "轸宿一(γ Crv)", "beast": "南方朱雀", "color": "#f87171", "ra": 183.95, "dec": -17.54, "span": "十七度", "fenye": "楚地·荆州", "branch": "巳"},
]

# 周易六十四卦全典
HEXAGRAMS_64: dict[int, dict[str, str]] = {
    1: {"name": "乾", "symbol": "䷀", "fullName": "乾为天", "branch": "子", "deg": "90°", "sysLabel": "天赤道圈", "desc": "纯阳六爻，天一赤道系统，立极之始。"},
    2: {"name": "坤", "symbol": "䷁", "fullName": "坤为地", "branch": "丑", "deg": "60°", "sysLabel": "天赤道圈", "desc": "纯阴六爻，黄道坐标副贰之始，阴阳互根。"},
    3: {"name": "屯", "symbol": "䷂", "fullName": "水雷屯", "branch": "寅", "deg": "30°", "sysLabel": "黄道圈", "desc": "刚柔始交而难生，寅位演进草木萌芽。"},
    4: {"name": "蒙", "symbol": "䷃", "fullName": "山水蒙", "branch": "卯", "deg": "0°", "sysLabel": "黄道圈", "desc": "立圭表八尺定里程，未位黄道八数童蒙为副式。"},
    5: {"name": "需", "symbol": "䷄", "fullName": "水天需", "branch": "辰", "deg": "330°", "sysLabel": "黄道圈", "desc": "五之数贯通黄赤两道，饮食生养之道。"},
    6: {"name": "讼", "symbol": "䷅", "fullName": "天水讼", "branch": "巳", "deg": "300°", "sysLabel": "黄道圈", "desc": "天水违行，巳位地户前候。"},
    7: {"name": "师", "symbol": "䷆", "fullName": "地水师", "branch": "午", "deg": "270°", "sysLabel": "黄道圈", "desc": "午位赤道四正，师出以律，与同人卦颠倒相应。"},
    8: {"name": "比", "symbol": "䷇", "fullName": "水地比", "branch": "未", "deg": "240°", "sysLabel": "黄道圈", "desc": "水在地上，未位圭表测影定历法里程。"},
    9: {"name": "小畜", "symbol": "䷈", "fullName": "风天小畜", "branch": "申", "deg": "210°", "sysLabel": "黄道圈", "desc": "九之方数 81=9²，直承天德见 90° 质变功能。"},
    10: {"name": "履", "symbol": "䷉", "fullName": "天泽履", "branch": "酉", "deg": "180°", "sysLabel": "天赤道圈", "desc": "酉位赤道四正，十进制成数分隔天地。"},
    11: {"name": "泰", "symbol": "䷊", "fullName": "地天泰", "branch": "戌", "deg": "150°", "sysLabel": "黄道圈", "desc": "天地交而万物通，正月建寅三阳开泰。"},
    12: {"name": "否", "symbol": "䷋", "fullName": "天地否", "branch": "亥", "deg": "120°", "sysLabel": "白道地平圈", "desc": "大往小来，亥位天门一统九宫。"},
    13: {"name": "同人", "symbol": "䷌", "fullName": "天火同人", "branch": "子", "deg": "90°", "sysLabel": "天赤道圈", "desc": "子位赤道四正，与午位师卦直线颠倒相应。"},
    14: {"name": "大有", "symbol": "䷍", "fullName": "火天大有", "branch": "丑", "deg": "60°", "sysLabel": "天赤道圈", "desc": "火在天上，大明中天，应天而时行。"},
    15: {"name": "谦", "symbol": "䷎", "fullName": "地山谦", "branch": "寅", "deg": "30°", "sysLabel": "黄道圈", "desc": "地中有山，内高外下天道亏盈。"},
    16: {"name": "豫", "symbol": "䷏", "fullName": "雷地豫", "branch": "卯", "deg": "0°", "sysLabel": "白道地平圈", "desc": "雷出地奋，天地以顺动。"},
    17: {"name": "随", "symbol": "䷐", "fullName": "泽雷随", "branch": "辰", "deg": "330°", "sysLabel": "白道地平圈", "desc": "泽中有雷，天下随时化生。"},
    18: {"name": "蛊", "symbol": "䷑", "fullName": "山风蛊", "branch": "巳", "deg": "300°", "sysLabel": "白道地平圈", "desc": "18=9×2=6×3=3×6，经过五行即为一个 90° 质变。"},
    19: {"name": "临", "symbol": "䷒", "fullName": "地泽临", "branch": "午", "deg": "270°", "sysLabel": "黄道圈", "desc": "十二月建丑二阳生，刚浸而长。"},
    20: {"name": "观", "symbol": "䷓", "fullName": "风地观", "branch": "未", "deg": "240°", "sysLabel": "黄道圈", "desc": "八月建酉四阴生，二宫 20 进位。"},
    21: {"name": "噬嗑", "symbol": "䷔", "fullName": "火雷噬嗑", "branch": "申", "deg": "210°", "sysLabel": "白道地平圈", "desc": "21 三₃ 周天明德之大源，雷电合而章。"},
    22: {"name": "贲", "symbol": "䷕", "fullName": "山火贲", "branch": "酉", "deg": "180°", "sysLabel": "黄道圈", "desc": "观乎天文以察时变，文质相成。"},
    23: {"name": "剥", "symbol": "䷖", "fullName": "山地剥", "branch": "戌", "deg": "150°", "sysLabel": "黄道圈", "desc": "九月建戌五阴极盛，顺而止之。"},
    24: {"name": "复", "symbol": "䷗", "fullName": "地雷复", "branch": "亥", "deg": "120°", "sysLabel": "白道地平圈", "desc": "冬至一阳来复，天门 4 矩 324 经节复见天地之心。"},
    25: {"name": "无妄", "symbol": "䷘", "fullName": "天雷无妄", "branch": "子", "deg": "90°", "sysLabel": "天赤道圈", "desc": "子位赤道四正，天下雷行物与无妄。"},
    26: {"name": "大畜", "symbol": "䷙", "fullName": "山天大畜", "branch": "丑", "deg": "60°", "sysLabel": "黄道圈", "desc": "天在山中，刚健笃实辉光日新。"},
    27: {"name": "颐", "symbol": "䷚", "fullName": "山雷颐", "branch": "寅", "deg": "30°", "sysLabel": "黄道圈", "desc": "27 经过 3 行即成 81 矩，九宫 3 宫根柢。"},
    28: {"name": "大过", "symbol": "䷛", "fullName": "泽风大过", "branch": "卯", "deg": "0°", "sysLabel": "白道地平圈", "desc": "卯位白道，一宫之 4 数，九宫大范。"},
    29: {"name": "坎", "symbol": "䷜", "fullName": "坎为水", "branch": "辰", "deg": "330°", "sysLabel": "天赤道圈", "desc": "水流不盈，天一生水纯一不杂。"},
    30: {"name": "离", "symbol": "䷝", "fullName": "离为火", "branch": "巳", "deg": "300°", "sysLabel": "天赤道圈", "desc": "大人继明照四方，三宫 30 进位。"},
    31: {"name": "咸", "symbol": "䷞", "fullName": "泽山咸", "branch": "午", "deg": "270°", "sysLabel": "白道地平圈", "desc": "山上有泽，天地感而万物化生。"},
    32: {"name": "恒", "symbol": "䷟", "fullName": "雷风恒", "branch": "未", "deg": "240°", "sysLabel": "白道地平圈", "desc": "以规矩久中，中五立极天地中和。"},
    33: {"name": "遁", "symbol": "䷠", "fullName": "天山遁", "branch": "申", "deg": "210°", "sysLabel": "白道地平圈", "desc": "六月建未二阴生，阴长阳消退避保真。"},
    34: {"name": "大壮", "symbol": "䷡", "fullName": "雷天大壮", "branch": "酉", "deg": "180°", "sysLabel": "天赤道圈", "desc": "二月建卯四阳生，雷在天上大亨以正。"},
    35: {"name": "晋", "symbol": "䷢", "fullName": "火地晋", "branch": "戌", "deg": "150°", "sysLabel": "黄道圈", "desc": "明出地上，昼日三接昭彰明德。"},
    36: {"name": "明夷", "symbol": "䷣", "fullName": "地火明夷", "branch": "亥", "deg": "120°", "sysLabel": "天赤道圈", "desc": "亥位天门九个明夷 324，十个明夷 360 周天。"},
    37: {"name": "家人", "symbol": "䷤", "fullName": "风火家人", "branch": "子", "deg": "90°", "sysLabel": "天赤道圈", "desc": "一宫中位第 5 数，均值 37，九数和 333。"},
    38: {"name": "睽", "symbol": "䷥", "fullName": "火泽睽", "branch": "丑", "deg": "60°", "sysLabel": "黄道圈", "desc": "火动而上泽动而下，求同存异。"},
    39: {"name": "蹇", "symbol": "䷦", "fullName": "水山蹇", "branch": "寅", "deg": "30°", "sysLabel": "黄道圈", "desc": "山上有水，见险而能止。"},
    40: {"name": "解", "symbol": "䷧", "fullName": "雷水解", "branch": "卯", "deg": "0°", "sysLabel": "白道地平圈", "desc": "四宫 40 解卦进位，雷雨作而百果甲坼。"},
    41: {"name": "损", "symbol": "䷨", "fullName": "山泽损", "branch": "辰", "deg": "330°", "sysLabel": "黄道圈", "desc": "损下益上，节制有度。"},
    42: {"name": "益", "symbol": "䷩", "fullName": "风雷益", "branch": "巳", "deg": "300°", "sysLabel": "白道地平圈", "desc": "风雷交作，天施地生其益无方。"},
    43: {"name": "夬", "symbol": "䷪", "fullName": "泽天夬", "branch": "午", "deg": "270°", "sysLabel": "天赤道圈", "desc": "三月建辰五阳决一阴，刚决柔也。"},
    44: {"name": "姤", "symbol": "䷫", "fullName": "天风姤", "branch": "未", "deg": "240°", "sysLabel": "天赤道圈", "desc": "五月建午一阴生，夏至中天与冬至复卦对立。"},
    45: {"name": "萃", "symbol": "䷬", "fullName": "泽地萃", "branch": "申", "deg": "210°", "sysLabel": "天赤道圈", "desc": "九宫中央 45 九₅，涵黄赤中数 4 与 5。"},
    46: {"name": "升", "symbol": "䷭", "fullName": "地风升", "branch": "酉", "deg": "180°", "sysLabel": "白道地平圈", "desc": "地中生木，柔以时升积小高大。"},
    47: {"name": "困", "symbol": "䷮", "fullName": "泽水困", "branch": "戌", "deg": "150°", "sysLabel": "白道地平圈", "desc": "水在泽下，黄标二宫自乘定宫律。"},
    48: {"name": "井", "symbol": "䷯", "fullName": "水风井", "branch": "亥", "deg": "120°", "sysLabel": "白道地平圈", "desc": "改邑不改井，第四层方阵圆满收束。"},
    49: {"name": "革", "symbol": "䷰", "fullName": "泽火革", "branch": "子", "deg": "90°", "sysLabel": "天赤道圈", "desc": "天地革而四时成，7×7=49 赤标七宫大展开。"},
    50: {"name": "鼎", "symbol": "䷱", "fullName": "火风鼎", "branch": "丑", "deg": "60°", "sysLabel": "白道地平圈", "desc": "大衍之数五十，正位凝命。"},
    51: {"name": "震", "symbol": "䷲", "fullName": "震为雷", "branch": "寅", "deg": "30°", "sysLabel": "天赤道圈", "desc": "帝出乎震，白道演起震之 1 数。"},
    52: {"name": "艮", "symbol": "䷳", "fullName": "艮为山", "branch": "卯", "deg": "0°", "sysLabel": "黄道圈", "desc": "时止则止时行则行，其道光明。"},
    53: {"name": "渐", "symbol": "䷴", "fullName": "风山渐", "branch": "辰", "deg": "330°", "sysLabel": "白道地平圈", "desc": "木在山上，循序渐进。"},
    54: {"name": "归妹", "symbol": "䷵", "fullName": "雷泽归妹", "branch": "巳", "deg": "300°", "sysLabel": "黄道圈", "desc": "东南巳位地户，六爻乘方 324 合天门 4 矩。"},
    55: {"name": "丰", "symbol": "䷶", "fullName": "雷火丰", "branch": "午", "deg": "270°", "sysLabel": "白道地平圈", "desc": "盛大之极，宜日中照天下。"},
    56: {"name": "旅", "symbol": "䷷", "fullName": "火山旅", "branch": "未", "deg": "240°", "sysLabel": "黄道圈", "desc": "山上有火，明慎用刑。"},
    57: {"name": "巽", "symbol": "䷸", "fullName": "巽为风", "branch": "申", "deg": "210°", "sysLabel": "白道地平圈", "desc": "随风巽，申命行事。"},
    58: {"name": "兑", "symbol": "䷹", "fullName": "兑为泽", "branch": "酉", "deg": "180°", "sysLabel": "天赤道圈", "desc": "两泽相丽，顺天应人。"},
    59: {"name": "涣", "symbol": "䷺", "fullName": "风水涣", "branch": "戌", "deg": "150°", "sysLabel": "白道地平圈", "desc": "风行水上，拯济化散。"},
    60: {"name": "节", "symbol": "䷻", "fullName": "水泽节", "branch": "亥", "deg": "120°", "sysLabel": "黄道圈", "desc": "西北亥位天门，节周天 360° 与六十甲子闭环。"},
    61: {"name": "中孚", "symbol": "䷼", "fullName": "风泽中孚", "branch": "子", "deg": "90°", "sysLabel": "黄道圈", "desc": "泽上有风，第 6 层收官之始。"},
    62: {"name": "小过", "symbol": "䷽", "fullName": "雷山小过", "branch": "丑", "deg": "60°", "sysLabel": "黄道圈", "desc": "山上有雷，小过顺行。"},
    63: {"name": "既济", "symbol": "䷾", "fullName": "水火既济", "branch": "寅", "deg": "30°", "sysLabel": "白道地平圈", "desc": "水火交泰，九宫 7 数大功告成。"},
    64: {"name": "未济", "symbol": "䷿", "fullName": "火水未济", "branch": "卯", "deg": "0°", "sysLabel": "白道地平圈", "desc": "火在水上，生生不息六十四卦终极大收官。"},
}


def format_ra_hms(ra_deg: float) -> str:
    """将赤经度数格式化为 XXh XXm."""
    total_hours = (ra_deg % 360.0) / 15.0
    hours = int(total_hours)
    minutes = int(round((total_hours - hours) * 60.0))
    if minutes == 60:
        hours = (hours + 1) % 24
        minutes = 0
    return f"{hours:02d}h {minutes:02d}m"


def solve_solar_ephemeris(
    lambda_deg: float,
    lat_deg: float = DEFAULT_LATITUDE,
    eps_deg: float = OBLIQUITY_DEG,
) -> dict[str, Any]:
    """根据太阳黄经与地理纬度解算赤经、赤纬、极距、正午太阳高度、昼长及八尺圭表影长."""
    lam_norm = float(lambda_deg) % 360.0
    lam = math.radians(lam_norm)
    eps = math.radians(eps_deg)

    sin_dec = math.sin(eps) * math.sin(lam)
    dec_rad = math.asin(max(-1.0, min(1.0, sin_dec)))
    dec_deg = math.degrees(dec_rad)

    ra_rad = math.atan2(math.cos(eps) * math.sin(lam), math.cos(lam))
    ra_deg = math.degrees(ra_rad) % 360.0
    polar_dist_deg = 90.0 - dec_deg
    noon_alt_deg = 90.0 - abs(float(lat_deg) - dec_deg)

    # 半昼弧角 cos(H0) = -tan(phi) * tan(dec)
    lat_rad = math.radians(max(-89.9, min(89.9, float(lat_deg))))
    cos_h0 = -math.tan(lat_rad) * math.tan(dec_rad)
    if cos_h0 <= -1.0:
        day_hours = 24.0
    elif cos_h0 >= 1.0:
        day_hours = 0.0
    else:
        day_hours = (2.0 * math.degrees(math.acos(cos_h0))) / 15.0

    # 八尺圭表影长 (正午高度 > 0 时)
    if noon_alt_deg > 0.5:
        shadow_chi = 8.0 / math.tan(math.radians(noon_alt_deg))
    else:
        shadow_chi = 999.0

    term_idx = int((lam_norm + 7.5) // 15.0) % 24
    term = SOLAR_TERMS_24[term_idx]
    hex_info = HEXAGRAMS_64.get(term["hexNum"], {})

    # 对应地支 (春分0° -> 卯位 idx=3, 夏至90° -> 午位 idx=6, 秋分180° -> 酉位 idx=9, 冬至270° -> 子位 idx=0)
    branch_idx = (3 + int((lam_norm + 15.0) // 30.0)) % 12
    branch = EARTHLY_BRANCHES[branch_idx]

    return {
        "lambda_deg": round(lam_norm, 2),
        "ra_deg": round(ra_deg, 2),
        "ra_hms": format_ra_hms(ra_deg),
        "dec_deg": round(dec_deg, 2),
        "polar_dist_deg": round(polar_dist_deg, 2),
        "noon_alt_deg": round(noon_alt_deg, 2),
        "day_hours": round(day_hours, 2),
        "night_hours": round(24.0 - day_hours, 2),
        "shadow_chi": round(shadow_chi, 2),
        "term": term,
        "hex": hex_info,
        "branch": branch,
        "palace_mod12": mod12_branch_index(int(round(lam_norm)) or 12),
    }
