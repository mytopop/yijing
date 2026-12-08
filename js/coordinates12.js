/* ==========================================================================
   《易经数理秘笈》标准天球架构与三大坐标系 3D 拓扑动力学引擎 (浑天全息精修版)
   严格遵循天文学与浑天仪标准天球架构 (Standard Celestial Sphere Architecture)：
   1. 水准地平面 (Horizon Plane · 白道天球相交圈)：
      - 水平基准大圆 (Y = 0)，外沿切入天球切出天青色白道圈 (Horizon Circle)
      - 地平面中央立体雕刻“天圆地方六壬地盘”(十二地支方盘、四正四维罗盘)
      - 彻底体现“白道坐标即地平面向外无限延展与天球相交圈”的本原数理
   2. 天轴 (Celestial Axis) 与北天极紫微星·北斗七星：
      - 倾角 36° (中原观星基准纬度)，指向天北极紫微星
      - 伴随北斗七星 (天枢、天璇、天玑、天权、玉衡、开阳、摇光) 勺柄指天纲
   3. 天赤道圈 (Celestial Equator · 朱砂红)：
      - 垂直于天轴，倾角 54°，与水准地平面精准交于正东(卯)与正西(酉)
      - 专属【子午卯酉】四正十字坐标系统
   4. 黄道圈 (Ecliptic · 翡翠金绿)：
      - 相对天赤道倾斜 23.5° (黄赤交角)，交于春分(卯)与秋分(酉)
      - 专属【辰戌丑未】四季墓土十字坐标系统，太阳周年流转
   5. 极简降噪与长焦视角 (消除广角畸变与大字牌拥挤)：
      - FOV 降至 26°，天球占比 65%，四周留白开阔深邃
      - 彻底废除大黑框 3D 药丸广告牌，采用晶莹微星点与极简单字徽标
   ========================================================================== */

(function () {
    'use strict';

    // 核心天文几何基准 (实体浑天浑厚粗管与高对比规格)
    const SPHERE_R = 7.6;                  // 天球基本半径
    const TUBE_R = 0.042;                  // 坐标大圈实体饱满管道半径 (加粗两倍，绝对清晰)
    const LATITUDE = 36.0;                 // 华夏中原洛阳观星纬度 36°N
    const EQUATOR_TILT = 90.0 - LATITUDE; // 天赤道相对地平面的倾角 (54°)
    const ECLIPTIC_OBLIQUITY = 23.44;      // 黄赤交角 (23.44° NASA J2000 基准)
    const RAD_TIANMEN_DIHU = THREE.MathUtils.degToRad(300); // 东南巳位角度

    // 二十四节气与梁致堂《周天360°》卦气九宫对照字典 (步长15°，0=春分0°)
    const SOLAR_TERMS_24 = [
        { idx: 0,  name: "春分", season: "仲春二月中", lon: 0,   hexNum: 34, palace: 1, palaceName: "坎一宫 (赤标一宫)", quadrant: "一象限·90°质变初萌", juDesc: "1矩基数 (1~81)",   gui9: "9 (入坎)",  note: "赤道卯位四正立极，太阳黄经0°，昼夜均平，雷天大壮四阳震奋。" },
        { idx: 1,  name: "清明", season: "季春三月节", lon: 15,  hexNum: 16, palace: 4, palaceName: "巽四宫 (赤标四宫)", quadrant: "一象限·春气生发",    juDesc: "1矩基数 (15~30)",  gui9: "6 (归巽)",  note: "黄经15°，万物洁齐，雷出地奋豫卦之象，风行地中木德旺相。" },
        { idx: 2,  name: "谷雨", season: "季春三月中", lon: 30,  hexNum: 43, palace: 4, palaceName: "巽四宫 (赤标四宫)", quadrant: "一象限·三阳开决",    juDesc: "1矩基数 (30~45)",  gui9: "3 (通震)",  note: "黄经30°进入辰位，泽天夬五阳决一阴，雨生百谷阳气上腾。" },
        { idx: 3,  name: "立夏", season: "孟夏四月节", lon: 45,  hexNum: 14, palace: 9, palaceName: "离九宫 (白标九宫)", quadrant: "一象限·阳气过半",    juDesc: "1矩基数 (45~60)",  gui9: "9 (入离)",  note: "黄经45°巳位前候，火天大有大明中天，夏长火德初显。" },
        { idx: 4,  name: "小满", season: "孟夏四月中", lon: 60,  hexNum: 1,  palace: 6, palaceName: "乾六宫 (白标六宫)", quadrant: "一象限·纯阳将极",    juDesc: "1矩基数 (60~75)",  gui9: "6 (入乾)",  note: "黄经60°，乾为天纯阳六爻极盛，物至于此小得盈满。" },
        { idx: 5,  name: "芒种", season: "仲夏五月节", lon: 75,  hexNum: 9,  palace: 7, palaceName: "兑七宫 (赤标七宫)", quadrant: "一象限·临近90°质变", juDesc: "1矩收官 (75~81)",  gui9: "3 (合90)",  note: "黄经75°，风天小畜直承天德，逼近第一象限90°质变极点。" },
        { idx: 6,  name: "夏至", season: "仲夏五月中", lon: 90,  hexNum: 44, palace: 2, palaceName: "坤二宫 (黄标二宫)", quadrant: "二象限·90°质变转折", juDesc: "2矩展开 (82~162)", gui9: "9 (一阴生)", note: "午位正南夏至极顶！赤纬+23.44°极距66.56°，天风姤一阴始生。" },
        { idx: 7,  name: "小暑", season: "季夏六月节", lon: 105, hexNum: 55, palace: 9, palaceName: "离九宫 (白标九宫)", quadrant: "二象限·盛极明照",    juDesc: "2矩中位 (105~120)", gui9: "6 (盛德)",  note: "黄经105°，雷火丰日中照天下，火气熏蒸，盛大之极。" },
        { idx: 8,  name: "大暑", season: "季夏六月中", lon: 120, hexNum: 33, palace: 8, palaceName: "艮八宫 (黄标八宫)", quadrant: "二象限·阴长阳退",    juDesc: "2矩扩展 (120~135)", gui9: "3 (入艮)",  note: "黄经120°未位四季土，天山遁二阴生而阳气开始收摄。" },
        { idx: 9,  name: "立秋", season: "孟秋七月节", lon: 135, hexNum: 12, palace: 2, palaceName: "坤二宫 (黄标二宫)", quadrant: "二象限·180°对折前",  juDesc: "2矩递进 (135~150)", gui9: "9 (天地否)", note: "黄经135°，天地否三阴三阳平判，金气初肃天地不交而万物转实。" },
        { idx: 10, name: "处暑", season: "孟秋七月中", lon: 150, hexNum: 45, palace: 5, palaceName: "中五宫 (黄标五宫)", quadrant: "二象限·中五制衡",    juDesc: "2矩尾段 (150~162)", gui9: "6 (萃聚)",  note: "黄经150°入戌，泽地萃顺天命而聚万物，中五立极调和寒暑。" },
        { idx: 11, name: "白露", season: "仲秋八月节", lon: 165, hexNum: 20, palace: 5, palaceName: "中五宫 (黄标五宫)", quadrant: "二象限·逼近180°",    juDesc: "3矩初启 (163~180)", gui9: "3 (归中)",  note: "黄经165°，风地观四阴生，阴气凝结为白露。" },
        { idx: 12, name: "秋分", season: "仲秋八月中", lon: 180, hexNum: 10, palace: 2, palaceName: "坤二宫 (黄标二宫)", quadrant: "三象限·180°直径对折", juDesc: "3矩展开 (163~243)", gui9: "9 (180°平)", note: "酉位正西赤道交点！黄经180°赤经12h，昼夜复归均平，履卦十进制分隔天地。" },
        { idx: 13, name: "寒露", season: "季秋九月节", lon: 195, hexNum: 36, palace: 7, palaceName: "兑七宫 (赤标七宫)", quadrant: "三象限·阳气入地",    juDesc: "3矩演化 (195~210)", gui9: "6 (明夷)",  note: "黄经195°，地火明夷明入地中，日照转短寒气逼近。" },
        { idx: 14, name: "霜降", season: "季秋九月中", lon: 210, hexNum: 23, palace: 8, palaceName: "艮八宫 (黄标八宫)", quadrant: "三象限·五阴剥落",    juDesc: "3矩深潜 (210~225)", gui9: "3 (山地剥)", note: "黄经210°戌位季秋墓土，山地剥五阴极盛，霜落木脱。" },
        { idx: 15, name: "立冬", season: "孟冬十月节", lon: 225, hexNum: 2,  palace: 6, palaceName: "乾六宫 (白标六宫)", quadrant: "三象限·纯阴归藏",    juDesc: "3矩归藏 (225~243)", gui9: "9 (坤纯阴)", note: "黄经225°，坤为地六阴纯极，万物收藏水始冰。" },
        { idx: 16, name: "小雪", season: "孟冬十月中", lon: 240, hexNum: 60, palace: 6, palaceName: "乾六宫 (白标六宫)", quadrant: "三象限·天门亥位",    juDesc: "4矩初启 (244~270)", gui9: "6 (节周天)", note: "黄经240°入天门亥位，水泽节天地以法律节制无穷气数。" },
        { idx: 17, name: "大雪", season: "仲冬十一月节", lon: 255, hexNum: 54, palace: 3, palaceName: "震三宫 (白标三宫)", quadrant: "三象限·临近270°",    juDesc: "4矩深进 (255~270)", gui9: "3 (归妹)",  note: "黄经255°，逼近冬至极南，天地大义阴阳消长至此极点。" },
        { idx: 18, name: "冬至", season: "仲冬十一月中", lon: 270, hexNum: 24, palace: 1, palaceName: "坎一宫 (赤标一宫)", quadrant: "四象限·270°一阳来复", juDesc: "4矩展开 (244~324)", gui9: "9 (见天心)", note: "子位正北冬至极点！赤纬-23.44°极距113.44°，地雷复一阳来复见天地之心。" },
        { idx: 19, name: "小寒", season: "季冬十二月节", lon: 285, hexNum: 3,  palace: 3, palaceName: "震三宫 (白标三宫)", quadrant: "四象限·阳气暗动",    juDesc: "4矩演化 (285~300)", gui9: "6 (水雷屯)", note: "黄经285°，水雷屯刚柔始交而难生，寒气极盛而阳气潜萌。" },
        { idx: 20, name: "大寒", season: "季冬十二月中", lon: 300, hexNum: 19, palace: 8, palaceName: "艮八宫 (黄标八宫)", quadrant: "四象限·二阳临进",    juDesc: "4矩收尾 (300~315)", gui9: "3 (地泽临)", note: "黄经300°丑位季冬墓土，地泽临二阳生刚浸而长，岁终待春。" },
        { idx: 21, name: "立春", season: "孟春正月节", lon: 315, hexNum: 11, palace: 3, palaceName: "震三宫 (白标三宫)", quadrant: "四象限·三阳开泰",    juDesc: "4矩324极 (315~324)", gui9: "9 (交泰)",  note: "黄经315°寅位少阳立极，地天泰小往大来天地交而万物通。" },
        { idx: 22, name: "雨水", season: "孟春正月中", lon: 330, hexNum: 5,  palace: 5, palaceName: "中五宫 (黄标五宫)", quadrant: "四象限·润物初生",    juDesc: "5矩周圆 (325~345)", gui9: "6 (水天需)", note: "黄经330°，水天需饮食生养之道，冰雪消融化为雨水。" },
        { idx: 23, name: "惊蛰", season: "仲春二月节", lon: 345, hexNum: 40, palace: 4, palaceName: "巽四宫 (赤标四宫)", quadrant: "四象限·360°大闭环",  juDesc: "周天360°归宗",       gui9: "9 (解甲坼)", note: "黄经345°逼近春分回归，雷水解雷雨作而百果草木皆甲坼。" }
    ];

    // 12 地支数据定义与空间归属 (朱砂红·赤金·天青 三大坐标纯正国风配色)
    const BRANCHES = [
        { idx: 0,  name: "子", sub: "",     angle: 90,  sys: "equator",  color: "#b91c1c", title: "子位 · 正北赤道四正", desc: "冬至一阳生 · 太阳10⁴家人卦 · 天一赤道系统 · 极北子午中轴" },
        { idx: 1,  name: "丑", sub: "",     angle: 60,  sys: "ecliptic", color: "#d97706", title: "丑位 · 东北黄道四季土", desc: "黄纬二尺表 · 阴阳交替 · 季冬墓土 · 黄道周年运行" },
        { idx: 2,  name: "寅", sub: "",     angle: 30,  sys: "lunar",    color: "#0284c7", title: "寅位 · 东北白道四维(地平)", desc: "少阳始生 · 三生万物 · 鬼门立极 · 地平面切点" },
        { idx: 3,  name: "卯", sub: "春分", angle: 0,   sys: "equator",  color: "#b91c1c", title: "卯位 · 正东赤道四正(春分)", desc: "春分日出卯时 · 太阳10³大过卦 · 赤道与地平东交点" },
        { idx: 4,  name: "辰", sub: "",     angle: 330, sys: "ecliptic", color: "#d97706", title: "辰位 · 东南黄道四季土", desc: "阳气升腾 · 草木长茂 · 季春墓土 · 节候流转" },
        { idx: 5,  name: "巳", sub: "地户", angle: 300, sys: "lunar",    color: "#0284c7", title: "巳位 · 东南白道地户(地平)", desc: "巽宫地户 · 阴阳生化所出 · 白道地平四维生化门" },
        { idx: 6,  name: "午", sub: "夏至", angle: 270, sys: "equator",  color: "#b91c1c", title: "午位 · 正南赤道四正(夏至)", desc: "夏至一阴生 · 太阳10²临卦 · 天道中天最高点" },
        { idx: 7,  name: "未", sub: "",     angle: 240, sys: "ecliptic", color: "#d97706", title: "未位 · 西南黄道四季土", desc: "未位立八尺圭表测影 · 定二十四节气七十二候" },
        { idx: 8,  name: "申", sub: "",     angle: 210, sys: "lunar",    color: "#0284c7", title: "申位 · 西南白道人门(地平)", desc: "坤宫人门 · 老阳大矩立极 · 地平面切点" },
        { idx: 9,  name: "酉", sub: "秋分", angle: 180, sys: "equator",  color: "#b91c1c", title: "酉位 · 正西赤道四正(秋分)", desc: "秋分日落酉时 · 太阳10¹履卦 · 赤道与地平西交点" },
        { idx: 10, name: "戌", sub: "",     angle: 150, sys: "ecliptic", color: "#d97706", title: "戌位 · 西北黄道四季土", desc: "万物归藏 · 阴凝霜降 · 季秋墓土 · 太阳入暮" },
        { idx: 11, name: "亥", sub: "天门", angle: 120, sys: "lunar",    color: "#0284c7", title: "亥位 · 西北白道天门(地平)", desc: "乾宫天门 · 神归之宅 · 与地户巳位三维贯通" }
    ];

    // 周天二十八星宿 (完全对齐《中国古星官图》原版 · 紫微垣·古星宿·分野古度规范)
    // 归属于赤道坐标系 (以天赤道为周天基准带，度量赤经入宿度与九州分野)
    const MANSIONS_28 = [
        // 东方苍龙七宿 (春木 · 澄澈天青蓝 #38bdf8)
        { name: "角", star: "角宿一(Spica)", hip: 65474, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 201.30, dec: -11.16, span: "十二度", degNum: 12, fenye: "郑地·兖州", branch: "辰", ci: "寿星", title: "角宿 · 苍龙之角", desc: "距星角宿一(Spica) · 入宿十二度 · 兖州分野 · 辰位寿星之次 · 苍龙之角、天门立极 · 律属春生" },
        { name: "亢", star: "亢宿一(κ Vir)", hip: 69427, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 213.22, dec: -9.87,  span: "九度",   degNum: 9,  fenye: "郑地·兖州", branch: "辰", ci: "寿星", title: "亢宿 · 苍龙之咽", desc: "距星亢宿一 · 入宿九度 · 兖州分野 · 辰位寿星之次 · 苍龙之喉颈 · 天子内朝之象" },
        { name: "氐", star: "氐宿一(α² Lib)", hip: 72622, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 222.72, dec: -16.04, span: "十六度", degNum: 16, fenye: "郑地·兖州", branch: "辰", ci: "寿星", title: "氐宿 · 天根龙胸", desc: "距星氐宿一 · 入宿十六度 · 兖州分野 · 辰位寿星之次 · 苍龙前胸前足 · 阳气炽盛草木畅达" },
        { name: "房", star: "房宿一(π Sco)", hip: 78265, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 239.71, dec: -26.11, span: "六度",   degNum: 6,  fenye: "宋地·豫州", branch: "卯", ci: "大火", title: "房宿 · 天驷龙腹", desc: "距星房宿一 · 入宿六度 · 豫州分野 · 卯位大火之次 · 苍龙之腹肋 · 四星连缀如驷马" },
        { name: "心", star: "心宿二(Antares)", hip: 80763, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 247.35, dec: -26.43, span: "六度",   degNum: 6,  fenye: "宋地·豫州", branch: "卯", ci: "大火", title: "心宿 · 大火龙心", desc: "距星心宿二(大火星) · 入宿六度 · 豫州分野 · 卯位大火之次 · 苍龙之心 · 七月流火定大暑 · 天下大辰之首" },
        { name: "尾", star: "尾宿一(μ¹ Sco)", hip: 82514, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 253.08, dec: -38.05, span: "十九度", degNum: 19, fenye: "燕地·幽州", branch: "寅", ci: "析木", title: "尾宿 · 苍龙之尾", desc: "距星尾宿一 · 入宿十九度 · 幽州分野 · 寅位析木之次 · 苍龙之尾九星盘卷 · 下临天汉江河" },
        { name: "箕", star: "箕宿一(γ Sgr)", hip: 88635, beast: "东方苍龙", group: "dragon", color: "#38bdf8", ra: 271.45, dec: -30.42, span: "十一度", degNum: 11, fenye: "燕地·幽州", branch: "寅", ci: "析木", title: "箕宿 · 天津风伯", desc: "距星箕宿一 · 入宿十一度 · 幽州分野 · 寅位析木之次 · 苍龙终结 · 箕主敖风、通达天津" },

        // 北方玄武七宿 (冬水 · 曜夜玄青紫靛 #818cf8)
        { name: "斗", star: "斗宿一(μ Sgr)", hip: 92041, beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 281.41, dec: -26.98, span: "二十五度", degNum: 25, fenye: "燕地·幽州", branch: "寅", ci: "析木/星纪", title: "斗宿 · 南斗六星", desc: "距星斗宿一 · 入宿二十五度 · 幽州分野 · 析木之次 · 北方玄武之首 · 南斗主生延寿天算" },
        { name: "牛", star: "牛宿一(β Cap)", hip: 100345, beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 305.25, dec: -14.78, span: "七度",   degNum: 7,  fenye: "吴地·扬州", branch: "丑", ci: "星纪", title: "牛宿 · 牵牛天关", desc: "距星牛宿一 · 入宿七度 · 扬州分野 · 丑位星纪之次 · 牵牛织女相望 · 统摄农桑耕种之纪" },
        { name: "女", star: "女宿一(ε Aqr)", hip: 102618, beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 311.92, dec: -9.50,  span: "十一度", degNum: 11, fenye: "吴地·扬州", branch: "丑", ci: "星纪", title: "女宿 · 须女天梭", desc: "距星女宿一 · 入宿十一度 · 扬州分野 · 丑位星纪之次 · 须女四星如天梭 · 阴凝之极" },
        { name: "虚", star: "虚宿一(β Aqr)", hip: 106278, beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 322.89, dec: -5.57,  span: "九度少弱", degNum: 9, fenye: "齐地·青州", branch: "子", ci: "玄枵", title: "虚宿 · 虚危司命", desc: "距星虚宿一 · 入宿九度少弱 · 青州分野 · 子位玄枵之次 · 坐正天赤道 · 冬至中宵太极所居" },
        { name: "危", star: "危宿一(α Aqr)", hip: 109074, beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 326.05, dec: 9.87,   span: "十六度", degNum: 16, fenye: "齐地·青州", branch: "子", ci: "玄枵", title: "危宿 · 天府司禄", desc: "距星危宿一 · 入宿十六度 · 青州分野 · 子位玄枵之次 · 跨入赤道以北 · 北陆冬深阳气始萌" },
        { name: "室", star: "室宿一(α Peg)", hip: 113963, beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 346.19, dec: 15.21,  span: "十七度", degNum: 17, fenye: "卫地·并州", branch: "亥", ci: "娵訾", title: "室宿 · 定星营室", desc: "距星室宿一(飞马座α) · 入宿十七度 · 并州分野 · 亥位娵訾之次 · 《诗经》定之方中作于楚宫" },
        { name: "壁", star: "壁宿一(γ Peg)", hip: 1067,   beast: "北方玄武", group: "turtle", color: "#818cf8", ra: 3.31,   dec: 15.18,  span: "九度",   degNum: 9,  fenye: "卫地·并州", branch: "亥", ci: "娵訾", title: "壁宿 · 东壁图书", desc: "距星壁宿一(飞马座γ) · 入宿九度 · 并州分野 · 亥位娵訾之次 · 东壁藏书与奎宿相映" },

        // 西方白虎七宿 (秋金 · 霜天素白月霜 #f1f5f9)
        { name: "奎", star: "奎宿一(η And)", hip: 4463,   beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 14.30,  dec: 23.42,  span: "十六度", degNum: 16, fenye: "鲁地·徐州", branch: "戌", ci: "降娄", title: "奎宿 · 天之武库", desc: "距星奎宿一 · 入宿十六度 · 徐州分野 · 戌位降娄之次 · 白虎之首 · 奎主文章与兵戈武库" },
        { name: "娄", star: "娄宿一(β Ari)", hip: 8903,   beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 28.66,  dec: 20.81,  span: "十二度", degNum: 12, fenye: "鲁地·徐州", branch: "戌", ci: "降娄", title: "娄宿 · 天狱牧养", desc: "距星娄宿一 · 入宿十二度 · 徐州分野 · 戌位降娄之次 · 白虎之颔 · 牧养万物聚散之象" },
        { name: "胃", star: "胃宿一(35 Ari)", hip: 12719,  beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 40.83,  dec: 27.71,  span: "十五度", degNum: 15, fenye: "鲁地·徐州", branch: "戌", ci: "大梁", title: "胃宿 · 天仓五谷", desc: "距星胃宿一 · 入宿十五度 · 徐州分野 · 戌位大梁之次 · 白虎胃囊 · 天之仓廪储蓄五谷" },
        { name: "昴", star: "昴宿一(17 Tau)", hip: 17499,  beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 56.22,  dec: 24.11,  span: "十一度", degNum: 11, fenye: "赵地·冀州", branch: "酉", ci: "大梁", title: "昴宿 · 旄头七星", desc: "距星昴宿一(金牛昴星团) · 入宿十一度 · 冀州分野 · 酉位大梁之次 · 西陆中天大宿" },
        { name: "毕", star: "毕宿一(ε Tau)", hip: 20889,  beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 67.15,  dec: 19.18,  span: "十七度", degNum: 17, fenye: "赵地·冀州", branch: "酉", ci: "实沈", title: "毕宿 · 汉之雨师", desc: "距星毕宿一 · 入宿十七度 · 冀州分野 · 酉位实沈之次 · 月离于毕俾滂沱矣 · 统摄天下阴晴" },
        { name: "觜", star: "觜宿一(λ Ori)", hip: 26207,  beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 83.78,  dec: 9.93,   span: "一度",   degNum: 1,  fenye: "晋地·益州", branch: "申", ci: "实沈", title: "觜宿 · 参伐之首", desc: "距星觜宿一 · 入宿仅一度 · 益州分野 · 申位实沈之次 · 周天最狭之宿 · 白虎之额顶" },
        { name: "参", star: "参宿一(ζ Ori)", hip: 26727,  beast: "西方白虎", group: "tiger",  color: "#f1f5f9", ra: 84.05,  dec: -1.94,  span: "十度",   degNum: 10, fenye: "晋地·益州", branch: "申", ci: "实沈", title: "参宿 · 白虎心伐", desc: "距星参宿一(猎户腰带) · 入宿十度 · 益州分野 · 申位实沈之次 · 坐正天赤道 · 白虎胸膛大辰" },

        // 南方朱雀七宿 (夏火 · 纯阳丹砂朱雀 #f87171)
        { name: "井", star: "井宿一(μ Gem)", hip: 30343,  beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 95.74,  dec: 22.51,  span: "三十三度", degNum: 33, fenye: "秦地·雍州", branch: "未", ci: "鹑首", title: "井宿 · 天门玉井", desc: "距星井宿一(双子座μ) · 入宿三十三度 · 雍州分野 · 未位鹑首之次 · 周天最广达三十三度 · 夏至极盛" },
        { name: "鬼", star: "鬼宿一(θ Cnc)", hip: 41822,  beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 127.90, dec: 18.09,  span: "二度半", degNum: 2.5, fenye: "秦地·雍州", branch: "未", ci: "鹑首", title: "鬼宿 · 积尸蜂巢", desc: "距星鬼宿一(蜂巢星团旁) · 入宿二度半 · 雍州分野 · 未位鹑首之次 · 朱雀之目 · 阴阳升降枢纽" },
        { name: "柳", star: "柳宿一(δ Hya)", hip: 42313,  beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 129.41, dec: 5.71,   span: "十四度", degNum: 14, fenye: "周地·三河", branch: "午", ci: "鹑火", title: "柳宿 · 朱雀之喙", desc: "距星柳宿一 · 入宿十四度 · 三河分野 · 午位鹑火之次 · 朱雀之鸟嘴 · 暑气大炽" },
        { name: "星", star: "星宿一(α Hya)", hip: 46390,  beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 141.90, dec: -8.66,  span: "七度",   degNum: 7,  fenye: "周地·三河", branch: "午", ci: "鹑火", title: "星宿 · 七星颈羽", desc: "距星星宿一(长蛇座α) · 入宿七度 · 三河分野 · 午位鹑火之次 · 朱雀之颈 · 轩辕帝星之会" },
        { name: "张", star: "张宿一(υ¹ Hya)", hip: 48356, beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 147.87, dec: -14.85, span: "十七度", degNum: 17, fenye: "周地·三河", branch: "午", ci: "鹑火", title: "张宿 · 朱鸟嗉囊", desc: "距星张宿一 · 入宿十七度 · 三河分野 · 午位鹑火之次 · 朱雀嗉囊展翅 · 盛德大业之象" },
        { name: "翼", star: "翼宿一(α Crt)", hip: 53740,  beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 164.94, dec: -18.30, span: "十九度", degNum: 19, fenye: "楚地·荆州", branch: "巳", ci: "鹑尾", title: "翼宿 · 朱雀之翼", desc: "距星翼宿一 · 入宿十九度 · 荆州分野 · 巳位鹑尾之次 · 朱雀之双翼 · 二十二星广布如翮" },
        { name: "轸", star: "轸宿一(γ Crv)", hip: 59803,  beast: "南方朱雀", group: "bird",   color: "#f87171", ra: 183.95, dec: -17.54, span: "十七度", degNum: 17, fenye: "楚地·荆州", branch: "巳", ci: "鹑尾", title: "轸宿 · 天车后轸", desc: "距星轸宿一 · 入宿十七度 · 荆州分野 · 巳位鹑尾之次 · 朱雀之尾车 · 环绕周天与苍龙角宿衔接" }
    ];

    // 周易六十四卦权威数理全息字典 (完全契合《易经数理秘笈》梁致堂原著图二六层方阵与卦气算理)
    const HEX_DATABASE = {
        1:  { name: "乾", symbol: "䷀", fullName: "乾为天", up: "乾天 ☰", down: "乾天 ☰", desc: "纯阳六爻，天一赤道系统，立极之始。居图二第一层正北子位，统摄天道四正子午中轴。", branch: "子", deg: "90°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        2:  { name: "坤", symbol: "䷁", fullName: "坤为地", up: "坤地 ☷", down: "坤地 ☷", desc: "纯阴六爻，黄道坐标副贰之始。居图二第一层东北丑位，阴阳互根承天时行。", branch: "丑", deg: "60°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        3:  { name: "屯", symbol: "䷂", fullName: "水雷屯", up: "坎水 ☵", down: "震雷 ☳", desc: "刚柔始交而难生。白道寅位演进，草木萌芽，天地交泰初创之象。", branch: "寅", deg: "30°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        4:  { name: "蒙", symbol: "䷃", fullName: "山水蒙", up: "艮山 ☶", down: "坎水 ☵", desc: "‘利用刑人’。赤道坐标之卯酉与子午四正相应。原书指出立圭表八尺定里程，未位黄道八数之童蒙为赤道坐标副式。", branch: "卯", deg: "0°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        5:  { name: "需", symbol: "䷄", fullName: "水天需", up: "坎水 ☵", down: "乾天 ☰", desc: "‘需利用恒’。五之数贯通黄赤两道，原书《序卦》饮食之道，以律数律得周天之明德。", branch: "辰", deg: "330°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        6:  { name: "讼", symbol: "䷅", fullName: "天水讼", up: "乾天 ☰", down: "坎水 ☵", desc: "天水违行。巳位白道地户前候，六以法律，事物自生而争辨之象。", branch: "巳", deg: "300°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        7:  { name: "师", symbol: "䷆", fullName: "地水师", up: "坤地 ☷", down: "坎水 ☵", desc: "午位赤道四正，‘师出以律’。子午线与13同人卦奇数直线颠倒相应（子位13×7=91在午位，午位7×7=49在子位）。", branch: "午", deg: "270°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        8:  { name: "比", symbol: "䷇", fullName: "水地比", up: "坎水 ☵", down: "坤地 ☷", desc: "水在地上，亲比相辅。未位黄道八数，圭表测影定历法里程。", branch: "未", deg: "240°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        9:  { name: "小畜", symbol: "䷈", fullName: "风天小畜", up: "巽风 ☴", down: "乾天 ☰", desc: "九之方数（81=9²），九宫周天气数源泉，直承天德以见90°之四时质变功能。", branch: "申", deg: "210°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        10: { name: "履", symbol: "䷉", fullName: "天泽履", up: "乾天 ☰", down: "兑泽 ☱", desc: "酉位赤道四正，‘上天下泽，辩上下定民志’。天有十日以十干纪之，十进制成数分隔天地。", branch: "酉", deg: "180°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        11: { name: "泰", symbol: "䷊", fullName: "地天泰", up: "坤地 ☷", down: "乾天 ☰", desc: "天地交而万物通。戌位黄道，小往大来，正月建寅三阳开泰之化身。", branch: "戌", deg: "150°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        12: { name: "否", symbol: "䷋", fullName: "天地否", up: "乾天 ☰", down: "坤地 ☷", desc: "‘大往小来’。亥位天门，周天360°气数尽由小畜90°达成质变一统九宫。", branch: "亥", deg: "120°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        13: { name: "同人", symbol: "䷌", fullName: "天火同人", up: "乾天 ☰", down: "离火 ☲", desc: "子位赤道四正，与午位师卦互为子午线奇数直线上下颠倒相应。", branch: "子", deg: "90°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        14: { name: "大有", symbol: "䷍", fullName: "火天大有", up: "离火 ☲", down: "乾天 ☰", desc: "火在天上，顺天休命。丑位赤道经行，大明于中天，应天而时行。", branch: "丑", deg: "60°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        15: { name: "谦", symbol: "䷎", fullName: "地山谦", up: "坤地 ☷", down: "艮山 ☶", desc: "地中有山，尊而光，卑而不可逾。寅位黄道，内高外下天道亏盈。", branch: "寅", deg: "30°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        16: { name: "豫", symbol: "䷏", fullName: "雷地豫", up: "震雷 ☳", down: "坤地 ☷", desc: "雷出地奋，万物萌动。卯位白道四维，天地以顺动，四时不过。", branch: "卯", deg: "0°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        17: { name: "随", symbol: "䷐", fullName: "泽雷随", up: "兑泽 ☱", down: "震雷 ☳", desc: "泽中有雷，天下随时。辰位白道，动而说，随时而化生。", branch: "辰", deg: "330°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        18: { name: "蛊", symbol: "䷑", fullName: "山风蛊", up: "艮山 ☶", down: "巽风 ☴", desc: "人事集中体现，18=9×2=6×3=3×6，经过五行即为一个90°质变，巳位白道地户。", branch: "巳", deg: "300°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        19: { name: "临", symbol: "䷒", fullName: "地泽临", up: "坤地 ☷", down: "兑泽 ☱", desc: "十二月建丑二阳生。午位黄道，泽上有地，刚浸而长，日至中天。", branch: "午", deg: "270°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        20: { name: "观", symbol: "䷓", fullName: "风地观", up: "巽风 ☴", down: "坤地 ☷", desc: "八月建酉四阴生。未位黄道，风行地上，省方观民设教，二宫20进位。", branch: "未", deg: "240°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        21: { name: "噬嗑", symbol: "䷔", fullName: "火雷噬嗑", up: "离火 ☲", down: "震雷 ☳", desc: "白道申位，‘利用狱’。21三₃周天明德之大源，雷电合而章。", branch: "申", deg: "210°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        22: { name: "贲", symbol: "䷕", fullName: "山火贲", up: "艮山 ☶", down: "离火 ☲", desc: "山下有火，天文也。酉位黄道，观乎天文以察时变，文质相成。", branch: "酉", deg: "180°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        23: { name: "剥", symbol: "䷖", fullName: "山地剥", up: "艮山 ☶", down: "坤地 ☷", desc: "九月建戌五阴极盛。戌位黄道，山附于地，柔变刚也，顺而止之。", branch: "戌", deg: "150°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        24: { name: "复", symbol: "䷗", fullName: "地雷复", up: "坤地 ☷", down: "震雷 ☳", desc: "‘反复其道，七日来复’。十一月建子冬至一阳生，‘复其见天地之心乎’，天门4矩324经节卦纪之复见天地之心。", branch: "亥", deg: "120°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        25: { name: "无妄", symbol: "䷘", fullName: "天雷无妄", up: "乾天 ☰", down: "震雷 ☳", desc: "子位赤道四正，七之01之数，天赤道四正，天下雷行，物与无妄。", branch: "子", deg: "90°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        26: { name: "大畜", symbol: "䷙", fullName: "山天大畜", up: "艮山 ☶", down: "乾天 ☰", desc: "天在山中，大明终始。丑位黄道，刚健笃实辉光，日新其德。", branch: "丑", deg: "60°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        27: { name: "颐", symbol: "䷚", fullName: "山雷颐", up: "艮山 ☶", down: "震雷 ☳", desc: "天地养万物圣人养贤。27经过3行即成一个81矩（81=27×3），九宫3宫之根柢。", branch: "寅", deg: "30°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        28: { name: "大过", symbol: "䷛", fullName: "泽风大过", up: "兑泽 ☱", down: "巽风 ☴", desc: "卯位白道，一宫之4数，履卦12方之12气数，大过而至于九宫范畴。", branch: "卯", deg: "0°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        29: { name: "坎", symbol: "䷜", fullName: "坎为水", up: "坎水 ☵", down: "坎水 ☵", desc: "水流不盈，行险不失其信。辰位赤道，天一生水，纯一不杂之象。", branch: "辰", deg: "330°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        30: { name: "离", symbol: "䷝", fullName: "离为火", up: "离火 ☲", down: "离火 ☲", desc: "大人以继明照于四方。巳位赤道，三宫30进位，日丽中天。", branch: "巳", deg: "300°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        31: { name: "咸", symbol: "䷞", fullName: "泽山咸", up: "兑泽 ☱", down: "艮山 ☶", desc: "山上有泽，柔上刚下。午位白道，天地感而万物化生，圣人感人心而天下和平。", branch: "午", deg: "270°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        32: { name: "恒", symbol: "䷟", fullName: "雷风恒", up: "震雷 ☳", down: "巽风 ☴", desc: "‘九二悔亡，能久中也’。未位黄道，以规矩久中，中五立极天地致中和。", branch: "未", deg: "240°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        33: { name: "遁", symbol: "䷠", fullName: "天山遁", up: "乾天 ☰", down: "艮山 ☶", desc: "六月建未二阴生。申位白道，天下有山，阴长阳消，退避保真。", branch: "申", deg: "210°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        34: { name: "大壮", symbol: "䷡", fullName: "雷天大壮", up: "震雷 ☳", down: "乾天 ☰", desc: "二月建卯四阳生。酉位赤道四正，雷在天上，大亨以正，阳气充沛。", branch: "酉", deg: "180°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        35: { name: "晋", symbol: "䷢", fullName: "火地晋", up: "离火 ☲", down: "坤地 ☷", desc: "明出地上，顺而丽大明。戌位黄道，昼日三接，昭彰明德。", branch: "戌", deg: "150°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        36: { name: "明夷", symbol: "䷣", fullName: "地火明夷", up: "坤地 ☷", down: "离火 ☲", desc: "‘明入地中’。亥位天门下九个明夷之324，十个明夷之360周天气数，一奇一偶一实一虚。", branch: "亥", deg: "120°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        37: { name: "家人", symbol: "䷤", fullName: "风火家人", up: "巽风 ☴", down: "离火 ☲", desc: "一宫中位第5数，算术均值37，该宫九数之和恰为37×9=333，子位赤道四正。", branch: "子", deg: "90°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        38: { name: "睽", symbol: "䷥", fullName: "火泽睽", up: "离火 ☲", down: "兑泽 ☱", desc: "火动而上泽动而下。丑位黄道，二女同居其志不同行，小事吉求同存异。", branch: "丑", deg: "60°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        39: { name: "蹇", symbol: "䷦", fullName: "水山蹇", up: "坎水 ☵", down: "艮山 ☶", desc: "山上有水，险阻艰难。寅位黄道，利西南不利东北，见险而能止。", branch: "寅", deg: "30°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        40: { name: "解", symbol: "䷧", fullName: "雷水解", up: "震雷 ☳", down: "坎水 ☵", desc: "‘雷雨作而百果草木皆甲坼’。卯位白道，四宫40解卦进位，化解险难生机勃发。", branch: "卯", deg: "0°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        41: { name: "损", symbol: "䷨", fullName: "山泽损", up: "艮山 ☶", down: "兑泽 ☱", desc: "损下益上，其道上行。辰位黄道，节制有度，惩忿窒欲。", branch: "辰", deg: "330°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        42: { name: "益", symbol: "䷩", fullName: "风雷益", up: "巽风 ☴", down: "震雷 ☳", desc: "风雷交作，损上益下。巳位白道，见善则迁有过则改，天施地生其益无方。", branch: "巳", deg: "300°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        43: { name: "夬", symbol: "䷪", fullName: "泽天夬", up: "兑泽 ☱", down: "乾天 ☰", desc: "三月建辰五阳决一阴。午位赤道四正，泽上于天，刚决柔也，居安思危。", branch: "午", deg: "270°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        44: { name: "姤", symbol: "䷫", fullName: "天风姤", up: "乾天 ☰", down: "巽风 ☴", desc: "‘女壮勿用取女’。五月建午一阴生，夏至中天极点，与冬至复卦形成子午二至两极对立。", branch: "未", deg: "240°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        45: { name: "萃", symbol: "䷬", fullName: "泽地萃", up: "兑泽 ☱", down: "坤地 ☷", desc: "‘萃聚也，顺天命也’。九宫中央45九₅，涵赤道中数4与黄道中数5，45×2=90°质变于巳位地户。", branch: "申", deg: "210°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        46: { name: "升", symbol: "䷭", fullName: "地风升", up: "坤地 ☷", down: "巽风 ☴", desc: "地中生木，柔以时升。酉位白道，顺天而积小以高大。", branch: "酉", deg: "180°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        47: { name: "困", symbol: "䷮", fullName: "泽水困", up: "兑泽 ☱", down: "坎水 ☵", desc: "水在泽下，困而致命遂志。戌位白道，黄标二宫自乘定宫律入巽四。", branch: "戌", deg: "150°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        48: { name: "井", symbol: "䷯", fullName: "水风井", up: "坎水 ☵", down: "巽风 ☴", desc: "改邑不改井，井以养人。亥位白道，第四层方阵圆满收束。", branch: "亥", deg: "120°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        49: { name: "革", symbol: "䷰", fullName: "泽火革", up: "兑泽 ☱", down: "离火 ☲", desc: "‘天地革而四时成’。子位赤道，七之自乘平方数（7×7=49），赤标七宫大展开。", branch: "子", deg: "90°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        50: { name: "鼎", symbol: "䷱", fullName: "火风鼎", up: "离火 ☲", down: "巽风 ☴", desc: "‘君子以正位凝命’。丑位白道，大衍之数五十，五之进位鼎卦立极。", branch: "丑", deg: "60°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        51: { name: "震", symbol: "䷲", fullName: "震为雷", up: "震雷 ☳", down: "震雷 ☳", desc: "‘帝出乎震’。白道演起震之1数，寅位白道立极，震惊百里，生生不息。", branch: "寅", deg: "30°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        52: { name: "艮", symbol: "䷳", fullName: "艮为山", up: "艮山 ☶", down: "艮山 ☶", desc: "‘艮止也，时止则止，时行则行’。卯位黄道，动静不失其时，其道光明。", branch: "卯", deg: "0°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        53: { name: "渐", symbol: "䷴", fullName: "风山渐", up: "巽风 ☴", down: "艮山 ☶", desc: "木在山上，循序渐进。辰位白道，女归吉，进以正可以正邦。", branch: "辰", deg: "330°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        54: { name: "归妹", symbol: "䷵", fullName: "雷泽归妹", up: "震雷 ☳", down: "兑泽 ☱", desc: "东南巳位地户！九与十相成（54=9×6，60=10×6），六爻乘方得324恰合天门4矩，天地之大义人之终始。", branch: "巳", deg: "300°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        55: { name: "丰", symbol: "䷶", fullName: "雷火丰", up: "震雷 ☳", down: "离火 ☲", desc: "日中则昃，月盈则食。午位白道，盛大之极，宜日中照天下。", branch: "午", deg: "270°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        56: { name: "旅", symbol: "䷷", fullName: "火山旅", up: "离火 ☲", down: "艮山 ☶", desc: "山上有火，行旅不止。未位黄道，明慎用刑而不留狱。", branch: "未", deg: "240°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        57: { name: "巽", symbol: "䷸", fullName: "巽为风", up: "巽风 ☴", down: "巽风 ☴", desc: "随风巽，君子以申命行事。申位白道，刚巽乎中正而志行。", branch: "申", deg: "210°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        58: { name: "兑", symbol: "䷹", fullName: "兑为泽", up: "兑泽 ☱", down: "兑泽 ☱", desc: "两泽相丽，和悦相感。酉位赤道四正，顺乎天而应乎人。", branch: "酉", deg: "180°", sys: "equator", sysLabel: "天赤道圈 (四正天道)" },
        59: { name: "涣", symbol: "䷺", fullName: "风水涣", up: "巽风 ☴", down: "坎水 ☵", desc: "风行水上，拯济化散。戌位白道，先王以享上帝立庙。", branch: "戌", deg: "150°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        60: { name: "节", symbol: "䷻", fullName: "水泽节", up: "坎水 ☵", down: "兑泽 ☱", desc: "西北亥位天门！水泽节，天地以法律，节周天360°无穷气数在九宫范畴，六十花甲子大闭环！", branch: "亥", deg: "120°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        61: { name: "中孚", symbol: "䷼", fullName: "风泽中孚", up: "巽风 ☴", down: "兑泽 ☱", desc: "泽上有风，诚信内充。图二最外第6层收官之始，子位黄道大信。", branch: "子", deg: "90°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        62: { name: "小过", symbol: "䷽", fullName: "雷山小过", up: "震雷 ☳", down: "艮山 ☶", desc: "山上有雷，可小事不可大事。丑位黄道，小过顺行。", branch: "丑", deg: "60°", sys: "ecliptic", sysLabel: "黄道圈 (四季墓土)" },
        63: { name: "既济", symbol: "䷾", fullName: "水火既济", up: "坎水 ☵", down: "离火 ☲", desc: "水在火上，水火交泰各得其位。寅位白道，九宫7数大功告成。", branch: "寅", deg: "30°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" },
        64: { name: "未济", symbol: "䷿", fullName: "火水未济", up: "离火 ☲", down: "坎水 ☵", desc: "火在水上，生生不息终而复始。卯位白道，六十四卦终极大收官！", branch: "卯", deg: "0°", sys: "lunar", sysLabel: "白道地平圈 (四维万物)" }
    };

    // 空间三维坐标转换器 (完全遵循原书《中国上古浑天架构与三大时空坐标系拓扑模型》正统几何真谛)
    // 1. 赤道坐标系【天道赤道大圈】: 0° 水平基准大圆，与垂直天轴 (Y轴) 垂直正交，专属【子午卯酉】四正
    // 2. 黄道坐标系【地纪黄道大圈】: 相对天赤道倾斜 +23.44° (黄赤交角)，专属【辰戌丑未】四季墓土
    // 3. 白道坐标系【地平天球相交圈】: 地平面向外延展与天球相交大圈，穿过西北天门(亥)与东南地户(巳)，专属【寅申巳亥】四维
    function getBranch3DPos(b, radius = SPHERE_R) {
        const rad = THREE.MathUtils.degToRad(b.angle);
        const x = radius * Math.cos(rad);
        const z = -radius * Math.sin(rad);

        if (b.sys === "equator") {
            // 天赤道: 0° 水平基准面，与垂直天轴严格正交
            return new THREE.Vector3(x, 0, z);
        } else if (b.sys === "ecliptic") {
            // 黄道: 绕卯-酉轴 (春分-秋分轴，X 轴) 倾斜严格的 23.44° 黄赤交角
            // 春分(卯，X=R)、秋分(酉，X=-R)交于赤道；夏至(午，Z=R)极顶抬升；冬至(子，Z=-R)极底潜沉
            const v = new THREE.Vector3(x, 0, z);
            v.applyAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-ECLIPTIC_OBLIQUITY));
            return v;
        } else if (b.sys === "lunar") {
            // 白道 (地平天球相交大圈): 穿过西北天门(亥)与东南地户(巳)
            // 相对天赤道沿与天门地户垂直的轴线倾斜 23.44°，与黄道形成优雅对称的天地交泰
            const v = new THREE.Vector3(x, 0, z);
            const rotAxis = new THREE.Vector3(
                -Math.sin(RAD_TIANMEN_DIHU), 
                0, 
                Math.cos(RAD_TIANMEN_DIHU)
            ).normalize();
            v.applyAxisAngle(rotAxis, THREE.MathUtils.degToRad(ECLIPTIC_OBLIQUITY));
            return v;
        }
        return new THREE.Vector3(x, 0, z);
    }

    // 依据赤道坐标系计算二十八宿三维天球坐标 (依据真实赤经 RA 与赤纬 Dec，天轴指向垂直天极)
        function getRaDecPos(raDeg, decDeg, radius = SPHERE_R * 1.05) {
        const raRad = THREE.MathUtils.degToRad(raDeg);
        const decRad = THREE.MathUtils.degToRad(decDeg);
        const cosDec = Math.cos(decRad);
        const x0 = radius * cosDec * Math.cos(raRad);
        const y0 = radius * Math.sin(decRad);
        const z0 = -radius * cosDec * Math.sin(raRad);
        return new THREE.Vector3(x0, y0, z0);
    }

    function getMansion3DPos(m, radius = SPHERE_R * 1.05) {
        // 春分点 RA=0° 对应卯位 (X轴正向)，逆时针旋转
        const raRad = THREE.MathUtils.degToRad(m.ra);
        const decRad = THREE.MathUtils.degToRad(m.dec);
        const cosDec = Math.cos(decRad);

        // 赤道坐标系：X=春分卯位，Y=天北极紫微星，Z=-夏至午位
        const x0 = radius * cosDec * Math.cos(raRad);
        const y0 = radius * Math.sin(decRad); // 赤纬：沿垂直天轴北正南负
        const z0 = -radius * cosDec * Math.sin(raRad);
        return new THREE.Vector3(x0, y0, z0);
    }

    // 计算距星在天赤道上的基准投影点 (入宿度赤道投影)
    function getMansionEquatorProjectPos(m, radius = SPHERE_R) {
        const raRad = THREE.MathUtils.degToRad(m.ra);
        const x0 = radius * Math.cos(raRad);
        const y0 = 0;
        const z0 = -radius * Math.sin(raRad);
        return new THREE.Vector3(x0, y0, z0);
    }

    class CelestialSphereMasterEngine {
        constructor() {
            this.container = document.getElementById("three-canvas-coordinates12");
            if (!this.container) return;

            this.width = this.container.clientWidth || window.innerWidth;
            this.height = this.container.clientHeight || (window.innerHeight - 60);

            this.autoSpin = false;
            this.orbitMotion = false;
            this.sliderAutoPlay = false;
            this.currentTermIndex = 0; // 0~24 连续节气位置 (0=春分 0°)
            this.speedMultiplier = 1.0;
            this.time = 0;

            // 动态爆炸解剖 (Exploded View) 模式状态
            this.exploded = false;
            this.explodeFactor = 0;

            // 详情抽屉卡片自动关闭定时器
            this.detailCardTimer = null;

            // 核心天文空间法向量 (完全遵循原书拓扑：天轴垂直正立，黄道倾斜 23.44°)
            this.poleDir = new THREE.Vector3(0, 1, 0);
            this.eclipticNormal = new THREE.Vector3(0, 1, 0).applyAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-ECLIPTIC_OBLIQUITY)).normalize();

            this.layers = {
                celestialShell: false, // 浑天晶球外壳 (默认关闭，消除反光遮挡)
                masterPlaques: false,  // 坐标系主名牌 (默认关闭，保持星空纯净)
                polarMeridians: false, // 天极入宿度经线 (默认关闭，避免线网杂乱)
                meridian: true,        // 金黄子午圈 (正午中轴 · 默认开启)
                primeVertical: false,  // 青绿卯酉圈 (春分秋分 · 默认关闭)
                zenithAxis: false,     // 天顶天底垂线 (默认关闭)
                lunar: true,           // 白道地平圈 (开启)
                horizonPlane: true,    // 易经数理地盘 (开启)
                equator: true,         // 天赤道圈 (开启)
                ecliptic: true,        // 黄道圈 (开启)
                solarTermTicks: true,  // 黄道24节气刻度齿 (默认开启)
                hourCircles: false,    // 赤道24小时经圈刻度 (默认关闭)
                axesCross: false,      // 三大坐标十字轴 (默认关闭，消除内部杂乱横杠)
                corridor: false,       // 天门地户通衢 (默认关闭，避免粗轴切屏)
                branches: true,        // 十二地支宝珠 (开启)
                labels: true,          // 地支与节气字标 (开启)
                sphere: false,         // 天球经纬骨架网 (默认关闭，消除密密麻麻的经纬网线)
                dipper: true,          // 北斗七星 (开启)
                mansions: true         // 二十八宿星象与群像 (开启)
            };

            this.targetCamPos = null;
            this.raycaster = new THREE.Raycaster();
            this.mouse = new THREE.Vector2(-999, -999);
            this.interactiveObjects = [];
            this.hoveredNode = null;

            // 《易经数理秘笈》核心地盘系统 (图二六十四卦方阵十二方位 / 图一81数理洛书方阵 / 太乙九宫)
            this.groundMode = "hex64"; // "hex64" | "luoshu81" | "taiyi"
            this.groundTextures = {};
            this.groundDisk = null;

            this.init();
        }

        init() {
            const steps = [
                ["createScene", () => this.createScene()],
                ["createLighting", () => this.createLighting()],
                ["createStarfield", () => this.createStarfield()],
                ["createCelestialSphereShell", () => this.createCelestialSphereShell()],         // 浑天晶球外壳 (张衡浑天如鸡子之壳)
                ["createCelestialSphereFramework", () => this.createCelestialSphereFramework()], // 浑天经纬骨架
                ["createFourGreatCircles", () => this.createFourGreatCircles()],                 // 古天文四大基准：子午圈、卯酉圈、天顶天底垂线
                ["createHorizonLunarSystem", () => this.createHorizonLunarSystem()],             // 太乙九宫水准地平与白道大圈
                ["createEquatorialSystem", () => this.createEquatorialSystem()],                 // 天赤道圈与24小时经圈
                ["createEclipticSystem", () => this.createEclipticSystem()],                     // 黄道圈与24节气刻度齿
                ["createCelestialAxisAndPolaris", () => this.createCelestialAxisAndPolaris()],   // 天轴与北极紫微星
                ["createBigDipper", () => this.createBigDipper()],                               // 北斗七星绕极
                ["createObserverAndTaiji", () => this.createObserverAndTaiji()],                 // 地心太极华夏九瀛蔚蓝地球
                ["createCrossAxesAndCorridor", () => this.createCrossAxesAndCorridor()],
                ["createSolsticeEquinoxProjectionBeams", () => this.createSolsticeEquinoxProjectionBeams()],         // 十字轴与天门地户通衢
                ["createBranchesAndLabels", () => this.createBranchesAndLabels()],               // 十二地支金石方牌
                ["createMasterOrbitPlaques", () => this.createMasterOrbitPlaques()],             // 坐标系四大主名牌
                ["create28MansionsRing", () => this.create28MansionsRing()],                     // 周天二十八星宿闭合星轨与星官
                ["createCelestialBodies", () => this.createCelestialBodies()],                   // 日月大明太阴天体与流光
                ["createEquatorFlowPulse", () => this.createEquatorFlowPulse()],                 // 赤道流光
                ["initTimelineTicks", () => this.initTimelineTicks()],                           // 初始化底部24节气滑轨刻度
                ["bindEvents", () => this.bindEvents()],
                ["initAstronomicalSolver", () => this.updateSolarTermState(0, true)],            // 初始化春分0°天文与卦气实测状态
                ["firstRender", () => this.renderer.render(this.scene, this.camera)],
                ["animate", () => this.animate()]
            ];

            for (const [name, fn] of steps) {
                try {
                    fn();
                } catch(err) {
                    console.error("STEP_FAILED: " + name, err);
                    break;
                }
            }
        }

        createScene() {
            this.scene = new THREE.Scene();
            // 华夏传统古天文底色：深邃玄青太虚夜空 (微泛墨黛石青，高古沉静，彻底消除俗艳冲撞)
            this.scene.background = new THREE.Color(0x071922);
            this.scene.fog = new THREE.FogExp2(0x071922, 0.0030);

            // 相机饱满视距 (浑天仪占据全屏约 72% 视野，开阔深邃大气，四周留白舒适)
            this.camera = new THREE.PerspectiveCamera(28, this.width / this.height, 0.1, 1000);
            this.camera.position.set(0.001, 14.5, 23.5);

            this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
            this.renderer.setSize(this.width, this.height);
            this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
            this.renderer.outputEncoding = THREE.sRGBEncoding;
            this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
            this.renderer.toneMappingExposure = 1.08;
            this.container.appendChild(this.renderer.domElement);

            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
            this.controls.minDistance = 8.0;
            this.controls.maxDistance = 55.0;
            this.controls.target.set(0, 0, 0);

            // 主旋转动力学分组
            this.mainGroup = new THREE.Group();
            this.scene.add(this.mainGroup);

            // 专属图层分组
            this.layerGroups = {
                celestialShell: new THREE.Group(),
                masterPlaques: new THREE.Group(),
                polarMeridians: new THREE.Group(),
                meridian: new THREE.Group(),
                primeVertical: new THREE.Group(),
                zenithAxis: new THREE.Group(),
                sphere: new THREE.Group(),
                horizonPlane: new THREE.Group(),
                lunar: new THREE.Group(),
                equator: new THREE.Group(),
                hourCircles: new THREE.Group(),
                ecliptic: new THREE.Group(),
                solarTermTicks: new THREE.Group(),
                axesCross: new THREE.Group(),
                corridor: new THREE.Group(),
                branches: new THREE.Group(),
                labels: new THREE.Group(),
                dipper: new THREE.Group(),
                mansions: new THREE.Group()
            };

            const fixedHorizonKeys = new Set(["horizonPlane", "meridian", "primeVertical", "zenithAxis"]);
            for (const key in this.layerGroups) {
                if (this.layers[key] !== undefined) {
                    this.layerGroups[key].visible = this.layers[key];
                }
                if (fixedHorizonKeys.has(key)) {
                    this.scene.add(this.layerGroups[key]); // 华夏浑天数理正道：天动地静，地平、子午圈、卯酉圈与天顶垂线恒定测站不转
                } else {
                    this.mainGroup.add(this.layerGroups[key]);
                }
            }
        }

        createLighting() {
            // 实体浑天仪立体金石光照体系：柔和自然漫射环境光 + 暖金侧顶天光 + 幽蓝轮廓光
            const ambient = new THREE.AmbientLight(0xf1f5f9, 0.72);
            this.scene.add(ambient);

            // 天顶紫微暖阳主光 (照亮朱砂赤道与赤金黄道高光)
            const topLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
            topLight.position.set(16, 30, 20);
            this.scene.add(topLight);

            // 侧向石青天蓝补光 (柔和暗部过渡)
            const sideLight = new THREE.DirectionalLight(0xbae6fd, 0.38);
            sideLight.position.set(-18, 12, -18);
            this.scene.add(sideLight);

            // 地平向上托光 (微弱古铜暖金托底)
            const bottomLight = new THREE.DirectionalLight(0xfef3c7, 0.20);
            bottomLight.position.set(0, -20, 0);
            this.scene.add(bottomLight);
        }

        createStarfield() {
            // 遵循极简高古视觉标准：彻底消除无序随机星辰粒子，还太虚苍穹以纯粹深邃之玄青墨黛
            // 不向场景中添加任何多余杂尘噪点，视线 100% 聚焦于中央浑天推演主体
        }

        // 0. 华夏浑天仪空灵深苍仪轨 (告别塑料球罩 · 升级为高透天球微光 + 六合仪双环骨架 + 深邃星辰微尘)
        createCelestialSphereShell() {
            const grp = this.layerGroups.celestialShell;

            // 1. 超高透光灵动天球壳 (透光率 0.96 · 内部清澈剔透，仅球缘泛起极淡玄青天光)
            const shellGeo = new THREE.SphereGeometry(SPHERE_R, 64, 48);
            const shellMat = new THREE.MeshPhysicalMaterial({
                color: 0x0f2733,
                roughness: 0.1,
                metalness: 0.05,
                transmission: 0.96,
                transparent: true,
                opacity: 0.05,
                depthWrite: false,
                side: THREE.BackSide
            });
            grp.add(new THREE.Mesh(shellGeo, shellMat));

            // 2. 六合仪古典金铜经纬规圈 (正统浑仪经纬骨架，极细古铜金发光线)
            // 恒显圈 (北纬 36° · 洛阳立极北极恒显规环)
            const lat36R = SPHERE_R * Math.cos(THREE.MathUtils.degToRad(36));
            const lat36Y = SPHERE_R * Math.sin(THREE.MathUtils.degToRad(36));
            const c36 = new THREE.EllipseCurve(0, 0, lat36R, lat36R, 0, Math.PI * 2, false, 0);
            const pts36 = c36.getPoints(96).map(p => new THREE.Vector3(p.x, lat36Y, p.y));
            grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts36), new THREE.LineBasicMaterial({ color: 0xc59b4b, transparent: true, opacity: 0.35 })));

            // 恒隐圈 (南纬 -36° · 洛阳立极南极恒隐规环)
            const cNeg36 = new THREE.EllipseCurve(0, 0, lat36R, lat36R, 0, Math.PI * 2, false, 0);
            const ptsNeg36 = cNeg36.getPoints(96).map(p => new THREE.Vector3(p.x, -lat36Y, p.y));
            grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ptsNeg36), new THREE.LineBasicMaterial({ color: 0xc59b4b, transparent: true, opacity: 0.20 })));

            // 四正子午与卯酉贯穿经圈 (古铜金双经规)
            [0, 90].forEach(deg => {
                const rad = THREE.MathUtils.degToRad(deg);
                const curve = new THREE.EllipseCurve(0, 0, SPHERE_R, SPHERE_R, 0, Math.PI * 2, false, 0);
                const pts = curve.getPoints(120).map(p => new THREE.Vector3(p.x * Math.cos(rad), p.y, p.x * Math.sin(rad)));
                grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xc59b4b, transparent: true, opacity: 0.28 })));
            });

            // 3. 深邃苍穹微尘星宿粒子 (450 颗深空微光恒星，如碎钻镶嵌苍穹，深邃浩瀚)
            const starGeo = new THREE.BufferGeometry();
            const starPos = [];
            for (let i = 0; i < 450; i++) {
                const u = Math.random();
                const v = Math.random();
                const theta = u * 2.0 * Math.PI;
                const phi = Math.acos(2.0 * v - 1.0);
                const r = SPHERE_R * (0.98 + Math.random() * 0.04);
                const sinPhi = Math.sin(phi);
                starPos.push(r * sinPhi * Math.cos(theta), r * Math.cos(phi), r * sinPhi * Math.sin(theta));
            }
            starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
            const starMat = new THREE.PointsMaterial({
                color: 0xffffff,
                size: 0.07,
                transparent: true,
                opacity: 0.55,
                blending: THREE.AdditiveBlending
            });
            this.starField = new THREE.Points(starGeo, starMat);
            grp.add(this.starField);
        }

        // 1. 浑天经纬骨架与子午立圈
        createCelestialSphereFramework() {
            const grp = this.layerGroups.sphere;

            // 子午立圈 (Celestial Meridian)：连接正南、天顶、天北极、正北 (青银晶莹细线)
            const meridianCurve = new THREE.EllipseCurve(0, 0, SPHERE_R, SPHERE_R, 0, Math.PI * 2, false, 0);
            const mPts = meridianCurve.getPoints(96).map(p => new THREE.Vector3(0, p.y, p.x));
            const mGeo = new THREE.BufferGeometry().setFromPoints(mPts);
            const mMat = new THREE.LineBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.45 });
            grp.add(new THREE.Line(mGeo, mMat));

            // 卯酉立圈 (Prime Vertical)：连接天顶与正东(卯)、正西(酉)
            const pvCurve = new THREE.EllipseCurve(0, 0, SPHERE_R, SPHERE_R, 0, Math.PI * 2, false, 0);
            const pvPts = pvCurve.getPoints(96).map(p => new THREE.Vector3(p.x, p.y, 0));
            const pvGeo = new THREE.BufferGeometry().setFromPoints(pvPts);
            const pvMat = new THREE.LineBasicMaterial({ color: 0xa5f3fc, transparent: true, opacity: 0.35 });
            grp.add(new THREE.Line(pvGeo, pvMat));
        }

        // 1.1 古天文四大圈：金黄子午圈(Meridian)、青绿卯酉圈(Prime Vertical)、天顶天底垂线(Zenith-Nadir)
        createFourGreatCircles() {
            // A. 金黄子午圈 (Meridian：连接正南午+Z、穹顶+Y、正北子-Z、渊底-Y · 使用TorusGeometry避免闭合端NaN)
            const grpMer = this.layerGroups.meridian;
            grpMer.clear();
            const rMer = SPHERE_R * 1.008;
            const merTubeGeo = new THREE.TorusGeometry(rMer, TUBE_R * 0.72, 12, 128);
            const merTubeMat = new THREE.MeshStandardMaterial({
                color: 0xeab308,
                emissive: 0x713f12,
                emissiveIntensity: 0.28,
                roughness: 0.25,
                metalness: 0.72,
                transparent: true,
                opacity: 0.90
            });
            const merMesh = new THREE.Mesh(merTubeGeo, merTubeMat);
            merMesh.rotation.y = Math.PI / 2; // YZ平面：正南+Z、天顶+Y、正北-Z、天底-Y
            merMesh.userData = {
                type: "orbit",
                name: "金黄子午圈 (Celestial Meridian)",
                tag: "古天文四大圈 · 测站固定",
                desc: "贯通正北(子)、天顶(Zenith)、正南(午)、天底(Nadir)的固定基准大圈。一切日月星辰运行至此圈最高点即‘日中/中天’，夏至太阳至此圈高度达 77.44°(极距 66.56°)。"
            };
            grpMer.add(merMesh);
            this.interactiveObjects.push(merMesh);

            // 子午圈高度角刻度齿 (每15°精细刻度)
            const merTickPos = [];
            for (let deg = 0; deg < 360; deg += 15) {
                const rad = THREE.MathUtils.degToRad(deg);
                const len = (deg % 90 === 0) ? 0.42 : 0.20;
                const y1 = Math.sin(rad) * (rMer - len * 0.35);
                const z1 = Math.cos(rad) * (rMer - len * 0.35);
                const y2 = Math.sin(rad) * (rMer + len * 0.55);
                const z2 = Math.cos(rad) * (rMer + len * 0.55);
                merTickPos.push(0, y1, z1, 0, y2, z2);
            }
            const merTickGeo = new THREE.BufferGeometry();
            merTickGeo.setAttribute("position", new THREE.Float32BufferAttribute(merTickPos, 3));
            grpMer.add(new THREE.LineSegments(merTickGeo, new THREE.LineBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.7 })));

            // B. 青绿卯酉圈 (Prime Vertical：连接正东卯+X、穹顶+Y、正西酉-X、渊底-Y)
            const grpPv = this.layerGroups.primeVertical;
            grpPv.clear();
            const rPv = SPHERE_R * 1.005;
            const pvTubeGeo = new THREE.TorusGeometry(rPv, TUBE_R * 0.65, 12, 128);
            const pvTubeMat = new THREE.MeshStandardMaterial({
                color: 0x10b981,
                emissive: 0x064e3b,
                emissiveIntensity: 0.25,
                roughness: 0.3,
                metalness: 0.65,
                transparent: true,
                opacity: 0.85
            });
            const pvMesh = new THREE.Mesh(pvTubeGeo, pvTubeMat);
            pvMesh.userData = {
                type: "orbit",
                name: "青绿卯酉圈 (Prime Vertical)",
                tag: "古天文四大圈 · 测站固定",
                desc: "贯通正东(卯)、天顶(Zenith)、正西(酉)、天底(Nadir)的东西向大圈，与子午圈正交。春分与秋分太阳从此圈与地平交汇点正东升起、正西落下。"
            };
            grpPv.add(pvMesh);
            this.interactiveObjects.push(pvMesh);

            // C. 天顶-天底垂线 (Zenith-Nadir Vertical Axis)
            const grpZenith = this.layerGroups.zenithAxis;
            grpZenith.clear();
            const zTop = SPHERE_R * 1.15;
            const zLineGeo = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(0, -zTop, 0),
                new THREE.Vector3(0, zTop, 0)
            ]);
            const zLineMat = new THREE.LineDashedMaterial({
                color: 0xa7f3d0,
                dashSize: 0.35,
                gapSize: 0.20,
                transparent: true,
                opacity: 0.85
            });
            const zLine = new THREE.Line(zLineGeo, zLineMat);
            zLine.computeLineDistances();
            grpZenith.add(zLine);

            // 天顶与天底宝珠及金石微标
            const zenithSphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.16, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.7 })
            );
            zenithSphere.position.set(0, zTop, 0);
            zenithSphere.userData = {
                type: "orbit",
                name: "天顶 (Zenith) · 地心垂线极点",
                tag: "地平坐标系极点",
                desc: "观测者头顶正上方垂线延长与天球相交点(高度角 +90°)，子午圈与卯酉圈正交于此。"
            };
            grpZenith.add(zenithSphere);
            this.interactiveObjects.push(zenithSphere);

            const nadirSphere = new THREE.Mesh(
                new THREE.SphereGeometry(0.14, 16, 16),
                new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 })
            );
            nadirSphere.position.set(0, -zTop, 0);
            grpZenith.add(nadirSphere);

            const zenithBadge = this.createBranchBadge("天顶 Zenith", "#10b981", true);
            zenithBadge.position.set(0, zTop + 0.55, 0);
            grpZenith.add(zenithBadge);

            const nadirBadge = this.createBranchBadge("天底 Nadir", "#38bdf8", false);
            nadirBadge.position.set(0, -zTop - 0.50, 0);
            grpZenith.add(nadirBadge);
        }

        // 2. 白道大圈 (地平面与天球相交大圈 · 贯通西北天门亥与东南地户巳) 与太乙九宫立极地盘
        createHorizonLunarSystem() {
            const grpLunar = this.layerGroups.lunar;
            const grpPlane = this.layerGroups.horizonPlane;

            // 原书核心拓扑：白道大圈穿过东南地户(巳)与西北天门(亥)，相对天赤道倾斜 23.44°
            const curve = new THREE.EllipseCurve(0, 0, SPHERE_R, SPHERE_R, 0, Math.PI * 2, false, 0);
            const rotAxis = new THREE.Vector3(
                -Math.sin(RAD_TIANMEN_DIHU), 
                0, 
                Math.cos(RAD_TIANMEN_DIHU)
            ).normalize();
            const pts = curve.getPoints(96).slice(0, -1).map(p => {
                const v = new THREE.Vector3(p.x, 0, p.y);
                v.applyAxisAngle(rotAxis, THREE.MathUtils.degToRad(ECLIPTIC_OBLIQUITY));
                return v;
            });
            this.lunarPath = new THREE.CatmullRomCurve3(pts, true);

            // 实体秘色天青水准大圈 (半径 0.105，温润如青瓷玉带，内敛沉静)
            const tubeGeo = new THREE.TubeGeometry(this.lunarPath, 128, TUBE_R, 16, true);
            const tubeMat = new THREE.MeshStandardMaterial({
                color: 0x2b86a4,
                emissive: 0x082f3d,
                emissiveIntensity: 0.18,
                roughness: 0.32,
                metalness: 0.50
            });
            const ringMesh = new THREE.Mesh(tubeGeo, tubeMat);
            ringMesh.userData = { 
                type: "orbit", 
                name: "白道地平圈 (地平天球相交大圈)", 
                desc: "《中国上古浑天架构》白道大圈 · 地平面向外延展与天球相交切出 · 专属【寅申巳亥】四维生化 · 贯穿天门地户" 
            };
            grpLunar.add(ringMesh);
            this.interactiveObjects.push(ringMesh);

            // 生成三种易经数理高保真地盘材质 (吸收《易经数理秘笈》核心数理与地平面模型)
            this.groundTextures.hex64 = this.generateGroundHex64Texture();
            this.groundTextures.luoshu81 = this.generateGroundLuoshu81Texture();
            this.groundTextures.taiyi = this.generateHorizonCompassTexture();

            // 易经数理地盘 (Horizon Disk · 嵌于地心原点，中五立极)
            // 严格以原书图二为绝对准绳：正南(午)在+Z，正北(子)在-Z，正东(卯)在+X，正西(酉)在-X
            const diskR = SPHERE_R * 0.72;
            const diskGeo = new THREE.CircleGeometry(diskR, 64);
            const diskMat = new THREE.MeshBasicMaterial({
                map: this.groundTextures[this.groundMode],
                side: THREE.DoubleSide
            });
            const disk = new THREE.Mesh(diskGeo, diskMat);
            disk.position.y = -0.02;
            disk.rotation.set(-Math.PI / 2, 0, 0); // 华夏正道：文字头朝远端(午)，正南俯视与极轴俯瞰时文字100%端正立起，绝不颠倒
            disk.userData = {
                type: "ground",
                name: "六十四卦六层方阵与中心十二方位盘",
                desc: "《易经数理秘笈》图二：中心十二地支八方米字立极，向外六层同心方回廊依次环纳六十四卦，天圆地方，承载周天之变。"
            };
            grpPlane.add(disk);
            this.groundDisk = disk;
            // 用户裁决：不需要点击，点击效果差，彻底移除地盘交互拾取，纯净沉稳
            // this.interactiveObjects.push(disk);

            // 地盘边缘烫金轮廓圈
            const rimGeo = new THREE.RingGeometry(diskR * 0.99, diskR * 1.015, 64);
            const rimMat = new THREE.MeshBasicMaterial({
                color: 0xb45309,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.65
            });
            const rim = new THREE.Mesh(rimGeo, rimMat);
            rim.rotation.set(-Math.PI / 2, 0, 0);
            grpPlane.add(rim);
        }

        // 易经数理地盘模式切换
        setGroundMode(mode) {
            if (this.groundTextures[mode] && this.groundDisk) {
                this.groundMode = mode;
                this.groundDisk.material.map = this.groundTextures[mode];
                this.groundDisk.material.needsUpdate = true;

                if (mode === "hex64") {
                    this.groundDisk.userData.name = "六十四卦六层方阵与中心十二方位盘";
                    this.groundDisk.userData.desc = "《易经数理秘笈》图二：中心十二地支八方米字立极，向外六层同心方回廊依次环纳六十四卦（乾1至未济64），天圆地方，承载周天之变。";
                } else if (mode === "luoshu81") {
                    this.groundDisk.userData.name = "八十一数洛书天元太极九宫大方阵";
                    this.groundDisk.userData.desc = "《易经数理秘笈》图一：九大宫位各涵九数，1~81洛书归藏排布，中心中五太极天心为41，统摄八方八卦生克数理。";
                } else {
                    this.groundDisk.userData.name = "太乙九宫八卦水准地盘";
                    this.groundDisk.userData.desc = "正统太乙九宫八卦地平式盘：戴九履一，二四为肩，六八为足，左三右七，中五立极。";
                }

                ["btn-ground-hex64", "btn-ground-luoshu81", "btn-ground-taiyi"].forEach(id => {
                    const btn = document.getElementById(id);
                    if (btn) btn.classList.remove("active");
                });
                const activeBtnId = mode === "hex64" ? "btn-ground-hex64" : (mode === "luoshu81" ? "btn-ground-luoshu81" : "btn-ground-taiyi");
                const activeBtn = document.getElementById(activeBtnId);
                if (activeBtn) activeBtn.classList.add("active");
            }
        }

        // 生成《易经数理秘笈》图二：六层嵌套六十四卦方阵与中心十二方位盘【4096 Retina 超清宋刻木拓贴图】
        // 生成《易经数理秘笈》图二：六层同心六十四卦方阵与中心十二方位盘【4096 Retina 超清宋刻木拓贴图】
        generateGroundHex64Texture() {
            const size = 4096;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            const c = size / 2;
            const rMax = size * 0.485;

            // 1. 底盘背景：宋代澄泥宣纸色 (温润沉静、高对比度金石底色)
            const grad = ctx.createRadialGradient(c, c, 120, c, c, rMax);
            grad.addColorStop(0, "#fcfaf4");
            grad.addColorStop(0.65, "#f7f2e4");
            grad.addColorStop(0.90, "#ede3ce");
            grad.addColorStop(1, "#dbc8aa");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(c, c, rMax, 0, Math.PI * 2);
            ctx.fill();

            // 2. 青铜与赤金双外规
            const rOuter1 = rMax - 6;
            const rOuter2 = rMax - 90;
            ctx.fillStyle = "#0c1824";
            ctx.beginPath();
            ctx.arc(c, c, rOuter1, 0, Math.PI * 2);
            ctx.arc(c, c, rOuter2, 0, Math.PI * 2, true);
            ctx.fill();

            ctx.strokeStyle = "#c59b4b";
            ctx.lineWidth = 5.0;
            ctx.beginPath();
            ctx.arc(c, c, rOuter1, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(c, c, rOuter2, 0, Math.PI * 2);
            ctx.stroke();

            // 3. 周天 360 度金色度数线
            const rDeg1 = rOuter2 - 6;
            const rDeg2 = rDeg1 - 36;
            ctx.strokeStyle = "rgba(180, 83, 9, 0.85)";
            ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.arc(c, c, rDeg1, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(c, c, rDeg2, 0, Math.PI * 2);
            ctx.stroke();
            for (let deg = 0; deg < 360; deg += 2) {
                const rad = deg * Math.PI / 180;
                const isMajor = deg % 30 === 0;
                const isMedium = deg % 10 === 0;
                const len = isMajor ? 32 : (isMedium ? 20 : 10);
                ctx.strokeStyle = isMajor ? "#b45309" : (isMedium ? "#0f172a" : "rgba(120, 113, 108, 0.60)");
                ctx.lineWidth = isMajor ? 3.5 : (isMedium ? 2.2 : 1.2);
                ctx.beginPath();
                ctx.moveTo(c + rDeg1 * Math.cos(rad), c - rDeg1 * Math.sin(rad));
                ctx.lineTo(c + (rDeg1 - len) * Math.cos(rad), c - (rDeg1 - len) * Math.sin(rad));
                ctx.stroke();
            }

            // 4. 《易经数理秘笈》核心正统图二：六层同心方阵与中心十二方位盘
            const boxHalf = 1380;
            const cBoxHalf = 420;
            const dStep = (boxHalf - cBoxHalf) / 6; // 160px 每层

            // 方阵赤金双外框
            ctx.strokeStyle = "#92400e";
            ctx.lineWidth = 8.0;
            ctx.strokeRect(c - boxHalf, c - boxHalf, boxHalf * 2, boxHalf * 2);
            ctx.strokeStyle = "rgba(180, 83, 9, 0.45)";
            ctx.lineWidth = 3.5;
            ctx.strokeRect(c - boxHalf - 14, c - boxHalf - 14, (boxHalf + 14) * 2, (boxHalf + 14) * 2);

            // 1~6 层方框同心分隔实线
            for (let k = 1; k <= 6; k++) {
                const rHalf = cBoxHalf + k * dStep;
                ctx.strokeStyle = k === 6 ? "#92400e" : "rgba(180, 83, 9, 0.70)";
                ctx.lineWidth = k === 6 ? 6.0 : 3.5;
                ctx.strokeRect(c - rHalf, c - rHalf, rHalf * 2, rHalf * 2);
            }

            // 中心第 0 层：十二地支方位盘
            ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
            ctx.fillRect(c - cBoxHalf, c - cBoxHalf, cBoxHalf * 2, cBoxHalf * 2);
            ctx.strokeStyle = "#92400e";
            ctx.lineWidth = 6.5;
            ctx.strokeRect(c - cBoxHalf, c - cBoxHalf, cBoxHalf * 2, cBoxHalf * 2);

            // 中心米字方位线
            ctx.strokeStyle = "rgba(180, 83, 9, 0.65)";
            ctx.lineWidth = 3.0;
            ctx.setLineDash([14, 10]);
            ctx.beginPath(); ctx.moveTo(c, c - cBoxHalf); ctx.lineTo(c, c + cBoxHalf); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(c - cBoxHalf, c); ctx.lineTo(c + cBoxHalf, c); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(c - cBoxHalf, c - cBoxHalf); ctx.lineTo(c + cBoxHalf, c + cBoxHalf); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(c + cBoxHalf, c - cBoxHalf); ctx.lineTo(c - cBoxHalf, c + cBoxHalf); ctx.stroke();
            ctx.setLineDash([]);

            // 中心立极大印：大号宋刻金石大字，纯正浓艳朱砂红与深邃玄黑
            ctx.font = "bold 86px 'Noto Serif SC', serif";
            ctx.fillStyle = "#991b1b"; // 朱砂大印红
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("中五立极", c, c - 48);
            ctx.font = "bold 46px 'Noto Serif SC', serif";
            ctx.fillStyle = "#0c0a09"; // 纯浓金石墨黑
            ctx.fillText("十二方位盘", c, c + 48);

            // 中心方格四周十二地支大字 (完全按照原书图二拓扑：上方午、下方子、左方卯、右方酉)
            const branchPos = [
                // 上边 (午为正南中天)
                { t: "巳", x: c - 260, y: c - cBoxHalf + 62, card: false },
                { t: "午", x: c,       y: c - cBoxHalf + 62, card: true },
                { t: "未", x: c + 140, y: c - cBoxHalf + 62, card: false },
                { t: "申", x: c + 280, y: c - cBoxHalf + 62, card: false },
                // 下边 (子为正北冬至)
                { t: "寅", x: c - 260, y: c + cBoxHalf - 62, card: false },
                { t: "丑", x: c - 120, y: c + cBoxHalf - 62, card: false },
                { t: "子", x: c + 50,  y: c + cBoxHalf - 62, card: true },
                { t: "亥", x: c + 250, y: c + cBoxHalf - 62, card: false },
                // 左边 (辰、卯)
                { t: "辰", x: c - cBoxHalf + 62, y: c - 140, card: false },
                { t: "卯", x: c - cBoxHalf + 62, y: c + 60,  card: true },
                // 右边 (酉、戌)
                { t: "酉", x: c + cBoxHalf - 62, y: c - 60,  card: true },
                { t: "戌", x: c + cBoxHalf - 62, y: c + 140, card: false }
            ];
            branchPos.forEach(b => {
                ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
                ctx.beginPath();
                ctx.arc(b.x, b.y, 44, 0, Math.PI * 2);
                ctx.fill();

                ctx.font = b.card ? "bold 78px 'Noto Serif SC', serif" : "bold 64px 'Noto Serif SC', serif";
                ctx.fillStyle = b.card ? "#dc2626" : "#0c0a09";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(b.t, b.x, b.y);
            });

            // 5. 严格按照原书图二《十二地支六十四卦同心方阵图》数据排布 (无一卦遗漏，上下顺序与原书100%对齐)
            const HEX64_LAYERS = [
                // 第 1 层
                {
                    k: 1,
                    top:    [{ name: "讼", num: 6 }, { name: "师", num: 7 }, { name: "比", num: 8 }, { name: "小畜", num: 9 }],
                    bottom: [{ name: "屯", num: 3 }, { name: "坤", num: 2 }, { name: "乾", num: 1 }, { name: "否", num: 12 }],
                    left:   [{ name: "需", num: 5 }, { name: "蒙", num: 4 }],   // 原书上为需5，下为蒙4
                    right:  [{ name: "泰", num: 11 }, { name: "履", num: 10 }]  // 原书上为泰11，下为履10
                },
                // 第 2 层
                {
                    k: 2,
                    top:    [{ name: "蛊", num: 18 }, { name: "临", num: 19 }, { name: "观", num: 20 }, { name: "噬嗑", num: 21 }],
                    bottom: [{ name: "谦", num: 15 }, { name: "大有", num: 14 }, { name: "同人", num: 13 }, { name: "复", num: 24 }],
                    left:   [{ name: "随", num: 17 }, { name: "豫", num: 16 }], // 原书上为随17，下为豫16
                    right:  [{ name: "剥", num: 23 }, { name: "贲", num: 22 }]  // 原书上为剥23，下为贲22
                },
                // 第 3 层
                {
                    k: 3,
                    top:    [{ name: "离", num: 30 }, { name: "咸", num: 31 }, { name: "恒", num: 32 }, { name: "遁", num: 33 }],
                    bottom: [{ name: "颐", num: 27 }, { name: "大畜", num: 26 }, { name: "无妄", num: 25 }, { name: "明夷", num: 36 }],
                    left:   [{ name: "坎", num: 29 }, { name: "大过", num: 28 }], // 原书上为坎29，下为大过28
                    right:  [{ name: "晋", num: 35 }, { name: "大壮", num: 34 }]  // 原书上为晋35，下为大壮34
                },
                // 第 4 层
                {
                    k: 4,
                    top:    [{ name: "益", num: 42 }, { name: "夬", num: 43 }, { name: "姤", num: 44 }, { name: "革", num: 45 }],
                    bottom: [{ name: "蹇", num: 39 }, { name: "睽", num: 38 }, { name: "家人", num: 37 }, { name: "井", num: 48 }],
                    left:   [{ name: "损", num: 41 }, { name: "解", num: 40 }], // 原书上为损41，下为解40
                    right:  [{ name: "困", num: 47 }, { name: "升", num: 46 }]  // 原书上为困47，下为升46
                },
                // 第 5 层
                {
                    k: 5,
                    top:    [{ name: "归妹", num: 54 }, { name: "丰", num: 55 }, { name: "旅", num: 56 }, { name: "巽", num: 57 }],
                    bottom: [{ name: "震", num: 51 }, { name: "鼎", num: 50 }, { name: "革", num: 49 }, { name: "节", num: 60 }],
                    left:   [{ name: "渐", num: 53 }, { name: "艮", num: 52 }], // 原书上为渐53，下为艮52
                    right:  [{ name: "涣", num: 59 }, { name: "兑", num: 58 }]  // 原书上为涣59，下为兑58
                },
                // 第 6 层
                {
                    k: 6,
                    top:    [],
                    bottom: [{ name: "既济", num: 63 }, { name: "小过", num: 62 }, { name: "中孚", num: 61 }],
                    left:   [{ name: "未济", num: 64 }],
                    right:  []
                }
            ];

            // 6. 单元格专业金石版刻渲染函数 (严禁任何文字重叠、穿插或上标错乱)
            function renderHorizontalCell(ctx, item, cx, cy, cellW, cellH) {
                const isPrimary = (
                    item.num === 1 || item.num === 2 || item.num === 29 || item.num === 30 ||
                    item.num === 51 || item.num === 52 || item.num === 57 || item.num === 58
                );
                const nameColor = isPrimary ? "#991b1b" : "#0c0a09"; // 主卦朱砂红，客卦金石浓黑
                const numColor = "#854d0e"; // 典雅深铜金

                // 卦名与数字单行连续排布，中间保留严格的呼吸间距，彻底消除重叠
                const nameStr = item.name;
                const numStr = String(item.num);

                ctx.font = "bold 52px 'Noto Serif SC', serif";
                const wName = ctx.measureText(nameStr).width;
                ctx.font = "bold 44px 'Outfit', 'Noto Serif SC', sans-serif";
                const wNum = ctx.measureText(numStr).width;
                const gap = 16;
                const totalW = wName + gap + wNum;

                // 若单元格横向空间有限，等比缩放
                let scale = 1.0;
                if (totalW > cellW - 20) {
                    scale = (cellW - 20) / totalW;
                }

                const fontNamePx = Math.floor(52 * scale);
                const fontNumPx = Math.floor(44 * scale);

                ctx.font = `bold ${fontNamePx}px 'Noto Serif SC', serif`;
                const scaledWName = ctx.measureText(nameStr).width;
                ctx.font = `bold ${fontNumPx}px 'Outfit', 'Noto Serif SC', sans-serif`;
                const scaledWNum = ctx.measureText(numStr).width;
                const scaledTotalW = scaledWName + gap * scale + scaledWNum;

                const startX = cx - scaledTotalW / 2;

                // 绘制卦名
                ctx.font = `bold ${fontNamePx}px 'Noto Serif SC', serif`;
                ctx.fillStyle = nameColor;
                ctx.textAlign = "left";
                ctx.textBaseline = "middle";
                ctx.fillText(nameStr, startX, cy);

                // 绘制卦数 (在同一水平基线上，紧随其后)
                ctx.font = `bold ${fontNumPx}px 'Outfit', 'Noto Serif SC', sans-serif`;
                ctx.fillStyle = numColor;
                ctx.fillText(numStr, startX + scaledWName + gap * scale, cy);
            }

            function renderVerticalCell(ctx, item, cx, cy, cellW, cellH) {
                const isPrimary = (
                    item.num === 1 || item.num === 2 || item.num === 29 || item.num === 30 ||
                    item.num === 51 || item.num === 52 || item.num === 57 || item.num === 58
                );
                const nameColor = isPrimary ? "#991b1b" : "#0c0a09";
                const numColor = "#854d0e";

                const isTwoChar = item.name.length > 1;
                const namePx = isTwoChar ? 48 : 56;

                // 上下两行舒展居中排布
                ctx.font = `bold ${namePx}px 'Noto Serif SC', serif`;
                ctx.fillStyle = nameColor;
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillText(item.name, cx, cy - 26);

                ctx.font = "bold 42px 'Outfit', 'Noto Serif SC', sans-serif";
                ctx.fillStyle = numColor;
                ctx.fillText(String(item.num), cx, cy + 28);
            }

            HEX64_LAYERS.forEach(layer => {
                const k = layer.k;
                const inR = cBoxHalf + (k - 1) * dStep;
                const outR = cBoxHalf + k * dStep;
                const midR = (inR + outR) / 2;

                // 绘制上边槽 (Y 居中于 c - midR)
                if (layer.top.length > 0) {
                    const totalW = outR * 2;
                    const cellW = totalW / layer.top.length;
                    const startX = c - outR;
                    const yCenter = c - midR;
                    layer.top.forEach((item, idx) => {
                        const cellX = startX + (idx + 0.5) * cellW;
                        const x0 = startX + idx * cellW;
                        const y0 = c - outR;
                        const y1 = c - inR;

                        if (idx > 0) {
                            ctx.strokeStyle = "rgba(180, 83, 9, 0.60)";
                            ctx.lineWidth = 3.0;
                            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
                        }
                        renderHorizontalCell(ctx, item, cellX, yCenter, cellW, dStep);
                    });
                }

                // 绘制下边槽 (Y 居中于 c + midR)
                if (layer.bottom.length > 0) {
                    const totalW = outR * 2;
                    const cellW = totalW / layer.bottom.length;
                    const startX = c - outR;
                    const yCenter = c + midR;
                    layer.bottom.forEach((item, idx) => {
                        const cellX = startX + (idx + 0.5) * cellW;
                        const x0 = startX + idx * cellW;
                        const y0 = c + inR;
                        const y1 = c + outR;

                        if (idx > 0) {
                            ctx.strokeStyle = "rgba(180, 83, 9, 0.60)";
                            ctx.lineWidth = 3.0;
                            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.stroke();
                        }
                        renderHorizontalCell(ctx, item, cellX, yCenter, cellW, dStep);
                    });
                }

                // 绘制左边槽 (X 居中于 c - midR)
                if (layer.left.length > 0) {
                    const totalH = inR * 2;
                    const cellH = totalH / layer.left.length;
                    const startY = c - inR;
                    const xCenter = c - midR;
                    layer.left.forEach((item, idx) => {
                        const cellY = startY + (idx + 0.5) * cellH;
                        const y0 = startY + idx * cellH;
                        const x0 = c - outR;
                        const x1 = c - inR;

                        if (idx > 0) {
                            ctx.strokeStyle = "rgba(180, 83, 9, 0.60)";
                            ctx.lineWidth = 3.0;
                            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
                        }
                        renderVerticalCell(ctx, item, xCenter, cellY, dStep, cellH);
                    });
                }

                // 绘制右边槽 (X 居中于 c + midR)
                if (layer.right.length > 0) {
                    const totalH = inR * 2;
                    const cellH = totalH / layer.right.length;
                    const startY = c - inR;
                    const xCenter = c + midR;
                    layer.right.forEach((item, idx) => {
                        const cellY = startY + (idx + 0.5) * cellH;
                        const y0 = startY + idx * cellH;
                        const x0 = c + inR;
                        const x1 = c + outR;

                        if (idx > 0) {
                            ctx.strokeStyle = "rgba(180, 83, 9, 0.60)";
                            ctx.lineWidth = 3.0;
                            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.stroke();
                        }
                        renderVerticalCell(ctx, item, xCenter, cellY, dStep, cellH);
                    });
                }

                // 层标徽章：仅放置在左上角回廊外沿的无字安全拐角处
                ctx.font = "bold 32px 'Outfit', sans-serif";
                ctx.fillStyle = "rgba(180, 83, 9, 0.60)";
                ctx.textAlign = "left";
                ctx.textBaseline = "top";
                ctx.fillText(`[${k}]`, c - outR + 18, c - outR + 18);
            });

            // 原书第 6 层右侧标注：行列标志虚线与文字
            ctx.strokeStyle = "rgba(180, 83, 9, 0.55)";
            ctx.lineWidth = 2.5;
            ctx.setLineDash([10, 8]);
            ctx.beginPath();
            ctx.moveTo(c + cBoxHalf, c + cBoxHalf + 20);
            ctx.lineTo(c + boxHalf + 160, c + cBoxHalf + 20);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.font = "bold 36px 'Noto Serif SC', serif";
            ctx.fillStyle = "#854d0e";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillText("行列标志", c + boxHalf + 28, c + cBoxHalf + 20);

            const tex = new THREE.CanvasTexture(canvas);
            tex.anisotropy = 16;
            tex.generateMipmaps = true;
            return tex;
        }

        generateGroundLuoshu81Texture() {
            const size = 2048;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            const c = size / 2;
            const rMax = size * 0.485;

            // 1. 底盘背景：温润宋代象牙白玉纸色 (实体不透明，纯正宣纸底)
            const grad = ctx.createRadialGradient(c, c, 50, c, c, rMax);
            grad.addColorStop(0, "#faf6ed");
            grad.addColorStop(0.55, "#f4eee1");
            grad.addColorStop(0.85, "#ece0ce");
            grad.addColorStop(1, "#dfd0bc");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(c, c, rMax, 0, Math.PI * 2);
            ctx.fill();

            // 2. 外规：战国青铜/宋代宣和浑仪青铜玄墨外规环
            const rOuter1 = rMax - 3;
            const rOuter2 = rMax - 40;
            ctx.fillStyle = "#152431";
            ctx.beginPath();
            ctx.arc(c, c, rOuter1, 0, Math.PI * 2);
            ctx.arc(c, c, rOuter2, 0, Math.PI * 2, true);
            ctx.fill();
            ctx.strokeStyle = "#c59b4b";
            ctx.lineWidth = 2.0;
            ctx.beginPath(); ctx.arc(c, c, rOuter1, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(c, c, rOuter2, 0, Math.PI * 2); ctx.stroke();

            // 3. 81 数理 9x9 大九宫大方阵
            const boxHalf = 620;
            const step = (boxHalf * 2) / 9; // 约 137.78px / 格
            const majorStep = step * 3;

            // 9x9 完整矩阵数据 (完全吸收图一原版)
            const matrix81 = [
                // row 0
                [{ n: 31, p: "四₄" }, { n: 76, p: "四₉" }, { n: 13, p: "四₂" }, { n: 36, p: "九₄" }, { n: 81, p: "九₉" }, { n: 18, p: "九₂" }, { n: 29, p: "二₄" }, { n: 74, p: "二₉" }, { n: 11, p: "二₂" }],
                // row 1
                [{ n: 22, p: "四₃" }, { n: 40, p: "四₅" }, { n: 58, p: "四₇" }, { n: 27, p: "九₃" }, { n: 45, p: "九₅" }, { n: 63, p: "九₇" }, { n: 20, p: "二₃" }, { n: 38, p: "二₅" }, { n: 56, p: "二₇" }],
                // row 2
                [{ n: 67, p: "四₈" }, { n:  4, p: "四₁" }, { n: 49, p: "四₆" }, { n: 72, p: "九₈" }, { n:  9, p: "九₁" }, { n: 54, p: "九₆" }, { n: 65, p: "二₈" }, { n:  2, p: "二₁" }, { n: 47, p: "二₆" }],
                // row 3
                [{ n: 30, p: "三₄" }, { n: 75, p: "三₉" }, { n: 12, p: "三₂" }, { n: 32, p: "五₄" }, { n: 77, p: "五₉" }, { n: 14, p: "五₂" }, { n: 34, p: "七₄" }, { n: 79, p: "七₉" }, { n: 16, p: "七₂" }],
                // row 4 (中五立极天心)
                [{ n: 21, p: "三₃" }, { n: 39, p: "三₅" }, { n: 57, p: "三₇" }, { n: 23, p: "五₃" }, { n: 41, p: "五₅" }, { n: 59, p: "五₇" }, { n: 25, p: "七₃" }, { n: 43, p: "七₅" }, { n: 61, p: "七₇" }],
                // row 5
                [{ n: 66, p: "三₈" }, { n:  3, p: "三₁" }, { n: 48, p: "三₆" }, { n: 68, p: "五₈" }, { n:  5, p: "五₁" }, { n: 50, p: "五₆" }, { n: 70, p: "七₈" }, { n:  7, p: "七₁" }, { n: 52, p: "七₆" }],
                // row 6
                [{ n: 35, p: "八₄" }, { n: 80, p: "八₉" }, { n: 17, p: "八₂" }, { n: 28, p: "一₄" }, { n: 73, p: "一₉" }, { n: 10, p: "一₂" }, { n: 33, p: "六₄" }, { n: 78, p: "六₉" }, { n: 15, p: "六₂" }],
                // row 7
                [{ n: 26, p: "八₃" }, { n: 44, p: "八₅" }, { n: 62, p: "八₇" }, { n: 19, p: "一₃" }, { n: 37, p: "一₅" }, { n: 55, p: "一₇" }, { n: 24, p: "六₃" }, { n: 42, p: "六₅" }, { n: 60, p: "六₇" }],
                // row 8
                [{ n: 71, p: "八₈" }, { n:  8, p: "八₁" }, { n: 53, p: "八₆" }, { n: 64, p: "一₈" }, { n:  1, p: "一₁" }, { n: 46, p: "一₆" }, { n: 69, p: "六₈" }, { n:  6, p: "六₁" }, { n: 51, p: "六₆" }]
            ];

            // 逐格绘制
            for (let r = 0; r < 9; r++) {
                for (let col = 0; col < 9; col++) {
                    const x = c - boxHalf + col * step;
                    const y = c - boxHalf + r * step;
                    const item = matrix81[r][col];
                    const isCenterHeart = (r === 4 && col === 4);

                    if (isCenterHeart) {
                        ctx.fillStyle = "rgba(245, 158, 11, 0.35)";
                        ctx.fillRect(x, y, step, step);
                    } else if (r >= 3 && r <= 5 && col >= 3 && col <= 5) {
                        ctx.fillStyle = "rgba(254, 249, 195, 0.45)";
                        ctx.fillRect(x, y, step, step);
                    }

                    // 单元格细金框
                    ctx.strokeStyle = "rgba(180, 83, 9, 0.35)";
                    ctx.lineWidth = 1.0;
                    ctx.strokeRect(x, y, step, step);

                    // 数字大号刻印
                    ctx.font = isCenterHeart ? "bold 32px 'Outfit', serif" : "bold 26px 'Outfit', serif";
                    ctx.fillStyle = isCenterHeart ? "#b91c1c" : "#0f172a";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(`${item.n}`, x + step / 2, y + step * 0.40);

                    // 角标注释刻印
                    ctx.font = "bold 16px 'Noto Serif SC', serif";
                    ctx.fillStyle = isCenterHeart ? "#92400e" : "#64748b";
                    ctx.fillText(`(${item.p})`, x + step / 2, y + step * 0.74);
                }
            }

            // 大九宫 3x3 粗金框
            ctx.strokeStyle = "#b45309";
            ctx.lineWidth = 3.5;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    ctx.strokeRect(c - boxHalf + j * majorStep, c - boxHalf + i * majorStep, majorStep, majorStep);
                }
            }

            // 整个大方阵双线外框
            ctx.strokeStyle = "#92400e";
            ctx.lineWidth = 4.5;
            ctx.strokeRect(c - boxHalf, c - boxHalf, boxHalf * 2, boxHalf * 2);
            ctx.strokeStyle = "rgba(180, 83, 9, 0.45)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(c - boxHalf - 6, c - boxHalf - 6, (boxHalf + 6) * 2, (boxHalf + 6) * 2);

            const tex = new THREE.CanvasTexture(canvas);
            tex.anisotropy = 16;
            tex.generateMipmaps = true;
            tex.minFilter = THREE.LinearMipmapLinearFilter;
            tex.magFilter = THREE.LinearFilter;
            return tex;
        }

        // 绘制高保真“天圆地方六壬地盘”水准面罗盘材质 (全面吸收《中国古星官图》原版 · 朱砂分野环与二十八宿古度)
        generateHorizonCompassTexture() {
            const size = 1024;
            const canvas = document.createElement("canvas");
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext("2d");
            const c = size / 2;
            const rMax = size * 0.485;

            // 1. 温润宋代象牙白玉水准底盘 (中心适度微透，让地心与天门地户通衢轴清澈透出，外规朱砂实底高贵庄严)
            const grad = ctx.createRadialGradient(c, c, 30, c, c, rMax);
            grad.addColorStop(0, "rgba(253, 252, 248, 0.42)");
            grad.addColorStop(0.50, "rgba(247, 244, 235, 0.62)");
            grad.addColorStop(0.85, "rgba(238, 232, 218, 0.88)");
            grad.addColorStop(1, "rgba(224, 216, 198, 0.50)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(c, c, rMax, 0, Math.PI * 2);
            ctx.fill();

            // 2. 《中国古星官图》原版核心标志：朱砂正红外规环 (宽度 24px)
            const rOuter1 = rMax - 2;
            const rOuter2 = rMax - 26;
            ctx.fillStyle = "#b70f22"; // 经典矿物朱砂正红底色
            ctx.beginPath();
            ctx.arc(c, c, rOuter1, 0, Math.PI * 2);
            ctx.arc(c, c, rOuter2, 0, Math.PI * 2, true);
            ctx.fill();

            ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(c, c, rOuter1, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(c, c, rOuter2, 0, Math.PI * 2);
            ctx.stroke();

            // 在朱砂外规环上雕刻：十二地支与九州分野大字 (原图核心规制)
            const fenyeList = [
                { deg: 0,   branch: "卯", fenye: "宋地·豫州" },
                { deg: 30,  branch: "寅", fenye: "燕地·幽州" },
                { deg: 60,  branch: "丑", fenye: "吴地·扬州" },
                { deg: 90,  branch: "子", fenye: "齐地·青州" },
                { deg: 120, branch: "亥", fenye: "卫地·并州" },
                { deg: 150, branch: "戌", fenye: "鲁地·徐州" },
                { deg: 180, branch: "酉", fenye: "赵地·冀州" },
                { deg: 210, branch: "申", fenye: "晋地·益州" },
                { deg: 240, branch: "未", fenye: "秦地·雍州" },
                { deg: 270, branch: "午", fenye: "周地·三河" },
                { deg: 300, branch: "巳", fenye: "楚地·荆州" },
                { deg: 330, branch: "辰", fenye: "郑地·兖州" }
            ];

            ctx.font = "bold 13px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#ffffff"; // 纯白字标，在朱砂红底上清晰夺目
            fenyeList.forEach(f => {
                const rad = f.deg * Math.PI / 180;
                const rMid = (rOuter1 + rOuter2) / 2;
                const x = c + rMid * Math.cos(rad);
                const y = c - rMid * Math.sin(rad);
                ctx.fillText(`${f.branch}·${f.fenye}`, x, y);

                // 分隔经线
                ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
                ctx.lineWidth = 1.0;
                const radSep = (f.deg + 15) * Math.PI / 180;
                ctx.beginPath();
                ctx.moveTo(c + rOuter1 * Math.cos(radSep), c - rOuter1 * Math.sin(radSep));
                ctx.lineTo(c + rOuter2 * Math.cos(radSep), c - rOuter2 * Math.sin(radSep));
                ctx.stroke();
            });

            // 3. 次外圈：周天 360° 细微度数刻度环与二十八宿入宿度基准
            const rDeg1 = rOuter2 - 2;
            const rDeg2 = rDeg1 - 18;
            ctx.strokeStyle = "rgba(180, 83, 9, 0.85)"; // 赤金细圈
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(c, c, rDeg1, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(c, c, rDeg2, 0, Math.PI * 2);
            ctx.stroke();

            // 细分刻度线
            for (let deg = 0; deg < 360; deg += 2) {
                const rad = deg * Math.PI / 180;
                const isMajor = deg % 30 === 0;
                const isMedium = deg % 10 === 0;
                const len = isMajor ? 14 : (isMedium ? 9 : 5);
                const r1 = rDeg1;
                const r2 = r1 - len;

                ctx.strokeStyle = isMajor ? "#b45309" : (isMedium ? "#0f172a" : "rgba(71, 85, 105, 0.65)");
                ctx.lineWidth = isMajor ? 1.8 : (isMedium ? 1.1 : 0.8);
                ctx.beginPath();
                ctx.moveTo(c + r1 * Math.cos(rad), c - r1 * Math.sin(rad));
                ctx.lineTo(c + r2 * Math.cos(rad), c - r2 * Math.sin(rad));
                ctx.stroke();
            }

            // 4. 四正四维方向大放射线
            [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].forEach(deg => {
                const rad = deg * Math.PI / 180;
                const isCard = (deg % 90 === 0);
                ctx.strokeStyle = isCard ? "rgba(183, 15, 34, 0.75)" : "rgba(2, 132, 199, 0.45)";
                ctx.lineWidth = isCard ? 1.5 : 1.0;
                ctx.beginPath();
                ctx.moveTo(c + 120 * Math.cos(rad), c - 120 * Math.sin(rad));
                ctx.lineTo(c + (rDeg2 - 10) * Math.cos(rad), c - (rDeg2 - 10) * Math.sin(rad));
                ctx.stroke();
            });

            // 5. 地盘中央雕刻：天圆地方 · 易经正统【太乙九宫 3×3 式盘】(戴九履一、左三右七、二四为肩、六八为足、中五立极)
            const boxHalf = size * 0.22; // 适度扩大九宫格至 450px，清晰易读
            ctx.strokeStyle = "#92400e";
            ctx.lineWidth = 3.5;
            ctx.strokeRect(c - boxHalf, c - boxHalf, boxHalf * 2, boxHalf * 2);

            // 内部方格线 (正统 3x3 太乙九宫格双线)
            const step = (boxHalf * 2) / 3;
            ctx.strokeStyle = "rgba(180, 83, 9, 0.65)";
            ctx.lineWidth = 1.8;
            for (let i = 1; i < 3; i++) {
                ctx.beginPath();
                ctx.moveTo(c - boxHalf + i * step, c - boxHalf);
                ctx.lineTo(c - boxHalf + i * step, c + boxHalf);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(c - boxHalf, c - boxHalf + i * step);
                ctx.lineTo(c + boxHalf, c - boxHalf + i * step);
                ctx.stroke();
            }

            // 太乙九宫方位卦名注记 (字号放大，清晰庄重，与地平周天四正四维严丝合缝对齐)
            // 坐标约定：X正向为卯(东/右)，Y负向(屏幕上方)为子(北)，Y正向(屏幕下方)为午(南)，X负向为酉(西/左)
            const ninePalaces = [
                // 上排(北方向，Y负向)：西北乾六、正北坎一、东北艮八
                { col: 0, row: 0, trigram: "乾六·金", name: "西北天门", color: "#0369a1" },
                { col: 1, row: 0, trigram: "坎一·水", name: "正北子宫", color: "#b91c1c" },
                { col: 2, row: 0, trigram: "艮八·土", name: "东北鬼门", color: "#0369a1" },
                // 中排：正西兑七、中宫中五、正东震三
                { col: 0, row: 1, trigram: "兑七·金", name: "正西酉宫", color: "#b91c1c" },
                { col: 1, row: 1, trigram: "中五·土", name: "天心立极", color: "#92400e" },
                { col: 2, row: 1, trigram: "震三·木", name: "正东卯宫", color: "#b91c1c" },
                // 下排(南方向，Y正向)：西南坤二、正南离九、东南巽四
                { col: 0, row: 2, trigram: "坤二·土", name: "西南人门", color: "#0369a1" },
                { col: 1, row: 2, trigram: "离九·火", name: "正南午宫", color: "#b91c1c" },
                { col: 2, row: 2, trigram: "巽四·木", name: "东南地户", color: "#0369a1" }
            ];

            ninePalaces.forEach(p => {
                const px = c - boxHalf + (p.col + 0.5) * step;
                const py = c - boxHalf + (p.row + 0.5) * step;
                if (p.col === 1 && p.row === 1) {
                    // 中宫：中五太乙天心立极
                    ctx.font = "bold 26px 'Noto Serif SC', serif";
                    ctx.fillStyle = "#92400e";
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText("中五·天心", px, py - 12);
                    ctx.font = "bold 15px 'Noto Serif SC', serif";
                    ctx.fillStyle = "#0f172a";
                    ctx.fillText("太乙立极", px, py + 14);
                } else {
                    ctx.font = "bold 22px 'Noto Serif SC', serif";
                    ctx.fillStyle = p.color;
                    ctx.textAlign = "center";
                    ctx.textBaseline = "middle";
                    ctx.fillText(p.trigram, px, py - 10);
                    ctx.font = "bold 14px 'Noto Serif SC', serif";
                    ctx.fillStyle = "#334155";
                    ctx.fillText(p.name, px, py + 12);
                }
            });

            // 6. 内圈四正四维金字注记 (字号显著提升至 20px)
            const innerDirLabels = [
                { text: "正东 · 卯 (春分)", deg: 0,   color: "#b91c1c" },
                { text: "东北 · 寅 (鬼门)", deg: 30,  color: "#0369a1" },
                { text: "东北 · 丑 (季冬)", deg: 60,  color: "#15803d" },
                { text: "正北 · 子 (冬至)", deg: 90,  color: "#b91c1c" },
                { text: "西北 · 亥 (天门)", deg: 120, color: "#0369a1" },
                { text: "西北 · 戌 (季秋)", deg: 150, color: "#15803d" },
                { text: "正西 · 酉 (秋分)", deg: 180, color: "#b91c1c" },
                { text: "西南 · 申 (人门)", deg: 210, color: "#0369a1" },
                { text: "西南 · 未 (季夏)", deg: 240, color: "#15803d" },
                { text: "正南 · 午 (夏至)", deg: 270, color: "#b91c1c" },
                { text: "东南 · 巳 (地户)", deg: 300, color: "#0369a1" },
                { text: "东南 · 辰 (季春)", deg: 330, color: "#15803d" }
            ];

            ctx.font = "bold 20px 'Noto Serif SC', serif";
            innerDirLabels.forEach(d => {
                const rad = d.deg * Math.PI / 180;
                const rText = rDeg2 - 32;
                const x = c + rText * Math.cos(rad);
                const y = c - rText * Math.sin(rad);

                ctx.fillStyle = d.color;
                ctx.fillText(d.text, x, y);
            });

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            texture.anisotropy = 16; // 16倍各向异性过滤，彻底消除倾斜俯角下的Mipmap模糊
            return texture;
        }

        // 3. 天赤道圈 (Celestial Equator · 纯正朱砂红 · 0° 水平基准大圈)
        createEquatorialSystem() {
            const grp = this.layerGroups.equator;

            // 原书核心拓扑：天赤道作为 0° 水平基准大圆，与天轴垂直正交
            const curve = new THREE.EllipseCurve(0, 0, SPHERE_R, SPHERE_R, 0, Math.PI * 2, false, 0);
            const pts = curve.getPoints(128).slice(0, -1).map(p => new THREE.Vector3(p.x, 0, p.y));
            this.equatorPath = new THREE.CatmullRomCurve3(pts, true);

            const tubeGeo = new THREE.TubeGeometry(this.equatorPath, 128, TUBE_R, 16, true);
            const tubeMat = new THREE.MeshStandardMaterial({
                color: 0xb93826,
                emissive: 0x4a1209,
                emissiveIntensity: 0.22,
                roughness: 0.25,
                metalness: 0.70
            });
            const ringMesh = new THREE.Mesh(tubeGeo, tubeMat);
            ringMesh.userData = { 
                type: "orbit", 
                name: "天赤道圈 (Celestial Equator)", 
                desc: "0° 水平基准大圆 · 垂直于南北天轴 · 专属【子午卯酉】四正十字 · 周天360°精密分度 · 统摄周日昼夜更替" 
            };
            grp.add(ringMesh);
            this.interactiveObjects.push(ringMesh);

            // 浑天仪精密机械刻度线：每 5° 一细刻、每 15° 一长刻、四正点立极指针
            const tickPositions = [];
            const tickColors = [];
            const cRed = new THREE.Color(0xef4444);
            const cGold = new THREE.Color(0xfde047);
            const cDim = new THREE.Color(0x7f1d1d);

            for (let deg = 0; deg < 360; deg += 5) {
                const rad = THREE.MathUtils.degToRad(deg);
                const isQuadrant = (deg % 90 === 0);
                const isMajor = (deg % 15 === 0);
                const tickLen = isQuadrant ? 0.65 : (isMajor ? 0.38 : 0.18);
                const col = isQuadrant ? cGold : (isMajor ? cRed : cDim);

                const x1 = Math.cos(rad) * (SPHERE_R - tickLen * 0.4);
                const z1 = Math.sin(rad) * (SPHERE_R - tickLen * 0.4);
                const x2 = Math.cos(rad) * (SPHERE_R + tickLen * 0.6);
                const z2 = Math.sin(rad) * (SPHERE_R + tickLen * 0.6);

                tickPositions.push(x1, 0, z1, x2, 0, z2);
                tickColors.push(col.r, col.g, col.b, col.r, col.g, col.b);
            }

            const tickGeo = new THREE.BufferGeometry();
            tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
            tickGeo.setAttribute('color', new THREE.Float32BufferAttribute(tickColors, 3));
            const tickMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, linewidth: 1.5 });
            const tickLines = new THREE.LineSegments(tickGeo, tickMat);
            grp.add(tickLines);

            // 3.1 赤道 24 小时经圈刻度弧线 (Hour Circles: 每1小时=15°，连接北天极与南天极)
            const grpHours = this.layerGroups.hourCircles;
            grpHours.clear();
            const rHour = SPHERE_R * 1.002;
            const hourMatNormal = new THREE.LineBasicMaterial({ color: 0xf87171, transparent: true, opacity: 0.25 });
            const hourMatMajor = new THREE.LineBasicMaterial({ color: 0xfca5a5, transparent: true, opacity: 0.55 });

            for (let h = 0; h < 24; h++) {
                // 0h 对应春分卯位 (+X)，6h 对应夏至午位 (+Z)，逆向顺行：与 BRANCHES 及黄道太阳方向保持赤经映射一致性
                const raDeg = h * 15;
                const rad = THREE.MathUtils.degToRad(raDeg);
                const isMajorHour = (h % 6 === 0);
                const isEvenHour = (h % 2 === 0);
                const arcPts = [];
                for (let dec = -85; dec <= 85; dec += 5) {
                    const decRad = THREE.MathUtils.degToRad(dec);
                    const cD = Math.cos(decRad);
                    arcPts.push(new THREE.Vector3(
                        rHour * cD * Math.cos(rad),
                        rHour * Math.sin(decRad),
                        rHour * cD * Math.sin(rad)
                    ));
                }
                const arcGeo = new THREE.BufferGeometry().setFromPoints(arcPts);
                grpHours.add(new THREE.Line(arcGeo, isMajorHour ? hourMatMajor : hourMatNormal));

                if (isEvenHour) {
                    const labelPos = new THREE.Vector3(Math.cos(rad) * (SPHERE_R + 0.45), 0.22, Math.sin(rad) * (SPHERE_R + 0.45));
                    const badge = this.createBranchBadge(`${h}h`, isMajorHour ? "#fde047" : "#fca5a5", isMajorHour);
                    badge.scale.set(0.85, 0.28, 1);
                    badge.position.copy(labelPos);
                    grpHours.add(badge);
                }
            }
        }

        // 4. 黄道圈 (Ecliptic · 纯正纯阳赤金 · 相对天赤道倾斜 +23.44° 黄赤交角 · 二十四节气分度)
        createEclipticSystem() {
            const grp = this.layerGroups.ecliptic;

            // 原书核心拓扑：黄道绕卯-酉轴 (春分-秋分轴，X 轴) 倾斜严格的 23.44°
            // 春分(卯)、秋分(酉)平交赤道；夏至(午)抬升 +23.44°；冬至(子)沉潜 -23.44°
            const curve = new THREE.EllipseCurve(0, 0, SPHERE_R, SPHERE_R, 0, Math.PI * 2, false, 0);
            const pts = curve.getPoints(128).slice(0, -1).map(p => {
                const v = new THREE.Vector3(p.x, 0, p.y);
                v.applyAxisAngle(new THREE.Vector3(1, 0, 0), THREE.MathUtils.degToRad(-ECLIPTIC_OBLIQUITY));
                return v;
            });
            this.eclipticPath = new THREE.CatmullRomCurve3(pts, true);

            const tubeGeo = new THREE.TubeGeometry(this.eclipticPath, 128, TUBE_R, 16, true);
            const tubeMat = new THREE.MeshStandardMaterial({
                color: 0xc8932b,
                emissive: 0x5a3b08,
                emissiveIntensity: 0.22,
                roughness: 0.25,
                metalness: 0.78
            });
            const ringMesh = new THREE.Mesh(tubeGeo, tubeMat);
            ringMesh.userData = { 
                type: "orbit", 
                name: "黄道圈 (Ecliptic)", 
                desc: "相对天赤道交角 23.44° · 专属【辰戌丑未】四季墓土十字 · 二十四节气太阳周年视运动轨道" 
            };
            grp.add(ringMesh);
            this.interactiveObjects.push(ringMesh);

            // 黄道二十四节气分度齿线与二分二至立极标尺 (收归于独立可显隐图层 solarTermTicks)
            const grpTicks = this.layerGroups.solarTermTicks;
            grpTicks.clear();
            const tickPositions = [];
            const tickColors = [];
            const cGold = new THREE.Color(0xfde047);
            const cAmber = new THREE.Color(0xd97706);
            const rotAxis = new THREE.Vector3(1, 0, 0);
            const rotAngle = THREE.MathUtils.degToRad(-ECLIPTIC_OBLIQUITY);

            const beadGeoNormal = new THREE.SphereGeometry(0.08, 12, 12);
            const beadGeoMajor = new THREE.SphereGeometry(0.14, 16, 16);
            const beadMatNormal = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.4 });
            const beadMatMajor = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.85 });

            for (let i = 0; i < 24; i++) {
                const deg = i * 15;
                const rad = THREE.MathUtils.degToRad(deg);
                const isSolsticeOrEquinox = (deg % 90 === 0);
                const tickLen = isSolsticeOrEquinox ? 0.65 : 0.32;
                const col = isSolsticeOrEquinox ? cGold : cAmber;

                let p1 = new THREE.Vector3(Math.cos(rad) * (SPHERE_R - tickLen * 0.4), 0, Math.sin(rad) * (SPHERE_R - tickLen * 0.4));
                let p2 = new THREE.Vector3(Math.cos(rad) * (SPHERE_R + tickLen * 0.65), 0, Math.sin(rad) * (SPHERE_R + tickLen * 0.65));
                p1.applyAxisAngle(rotAxis, rotAngle);
                p2.applyAxisAngle(rotAxis, rotAngle);

                tickPositions.push(p1.x, p1.y, p1.z, p2.x, p2.y, p2.z);
                tickColors.push(col.r, col.g, col.b, col.r, col.g, col.b);

                // 节气金点珠 (点击即可直接驱动太阳切换至该节气)
                const termData = SOLAR_TERMS_24[i];
                const beadPos = new THREE.Vector3(Math.cos(rad) * SPHERE_R, 0, Math.sin(rad) * SPHERE_R).applyAxisAngle(rotAxis, rotAngle);
                const bead = new THREE.Mesh(isSolsticeOrEquinox ? beadGeoMajor : beadGeoNormal, isSolsticeOrEquinox ? beadMatMajor : beadMatNormal);
                bead.position.copy(beadPos);
                bead.userData = {
                    type: "solar_term",
                    termIdx: i,
                    name: `${termData.name} (${termData.lon}°)`,
                    desc: `${termData.season} · ${termData.note}`
                };
                grpTicks.add(bead);
                this.interactiveObjects.push(bead);

                if (i % 3 === 0) {
                    const badgePos = p2.clone().multiplyScalar(1.03);
                    const badge = this.createBranchBadge(termData.name, isSolsticeOrEquinox ? "#fef08a" : "#fbbf24", isSolsticeOrEquinox);
                    badge.scale.set(isSolsticeOrEquinox ? 1.15 : 0.90, isSolsticeOrEquinox ? 0.36 : 0.28, 1);
                    badge.position.copy(badgePos);
                    grpTicks.add(badge);
                }
            }

            const tickGeo = new THREE.BufferGeometry();
            tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPositions, 3));
            tickGeo.setAttribute('color', new THREE.Float32BufferAttribute(tickColors, 3));
            const tickMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.90, linewidth: 1.5 });
            const tickLines = new THREE.LineSegments(tickGeo, tickMat);
            grpTicks.add(tickLines);
        }

        // 4.1 圭表测影与黄赤四正天地垂直投影光束 (周髀算经与授时历数理纽带)
        createSolsticeEquinoxProjectionBeams() {
            const grp = this.layerGroups.axesCross;
            const rotAxis = new THREE.Vector3(1, 0, 0);
            const rotAngle = THREE.MathUtils.degToRad(-ECLIPTIC_OBLIQUITY);

            // 夏至点 (黄经90°，正南午位赤纬最高处) -> 地盘正南午位
            const summerSun = new THREE.Vector3(0, 0, SPHERE_R).applyAxisAngle(rotAxis, rotAngle);
            const summerGround = new THREE.Vector3(summerSun.x, 0.05, summerSun.z);

            // 冬至点 (黄经270°，正北子位赤纬最低处) -> 地盘正北子位
            const winterSun = new THREE.Vector3(0, 0, -SPHERE_R).applyAxisAngle(rotAxis, rotAngle);
            const winterGround = new THREE.Vector3(winterSun.x, 0.05, winterSun.z);

            const beamMatSummer = new THREE.LineDashedMaterial({
                color: 0xf59e0b,
                dashSize: 0.35,
                gapSize: 0.20,
                transparent: true,
                opacity: 0.75,
                linewidth: 1.5
            });

            const beamMatWinter = new THREE.LineDashedMaterial({
                color: 0x38bdf8,
                dashSize: 0.35,
                gapSize: 0.20,
                transparent: true,
                opacity: 0.75,
                linewidth: 1.5
            });

            const makeBeam = (p1, p2, mat) => {
                const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
                const line = new THREE.Line(geo, mat);
                line.computeLineDistances();
                return line;
            };

            grp.add(makeBeam(summerSun, summerGround, beamMatSummer));
            grp.add(makeBeam(winterSun, winterGround, beamMatWinter));

            // 地盘投影光环 (标定夏至日中影长与冬至极阴交泰)
            const ringGeo = new THREE.RingGeometry(0.35, 0.48, 24);
            const ringMatS = new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
            const ringMatW = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });

            const circleS = new THREE.Mesh(ringGeo, ringMatS);
            circleS.rotation.x = -Math.PI / 2;
            circleS.position.copy(summerGround);
            grp.add(circleS);

            const circleW = new THREE.Mesh(ringGeo, ringMatW);
            circleW.rotation.x = -Math.PI / 2;
            circleW.position.copy(winterGround);
            grp.add(circleW);
        }

        createCelestialAxisAndPolaris() {
            const grp = this.layerGroups.sphere;

            // 原书核心拓扑：天轴垂直正立于天赤道中心 (沿 Y 轴指向正北极紫微星)
            this.poleDir = new THREE.Vector3(0, 1, 0);
            const axisLength = SPHERE_R * 2.36;

            // 统一极轴天体专管组 (便于俯瞰地盘时无死角全量隐藏)
            this.polarHubGroup = new THREE.Group();
            grp.add(this.polarHubGroup);

            // 饱满浑厚的赤金实体浑天天轴 (主柱垂直立极)
            const axisGeo = new THREE.CylinderGeometry(0.065, 0.065, axisLength, 20);
            const axisMat = new THREE.MeshStandardMaterial({
                color: 0xf59e0b,
                emissive: 0xb45309,
                emissiveIntensity: 0.35,
                roughness: 0.18,
                metalness: 0.85
            });
            const axisMesh = new THREE.Mesh(axisGeo, axisMat);
            axisMesh.position.set(0, 0, 0);
            this.polarHubGroup.add(axisMesh);
            this.axisMesh = axisMesh;

            // 浑天仪两极枢纽云纹铜套 (南极与北极的贯穿轴承环)
            this.polarRings = [];
            [-1, 1].forEach(sign => {
                const ringGeo = new THREE.TorusGeometry(0.20, 0.035, 12, 28);
                const ringMat = new THREE.MeshStandardMaterial({
                    color: 0xf59e0b,
                    emissive: 0xd97706,
                    roughness: 0.2,
                    metalness: 0.8
                });
                const polarRing = new THREE.Mesh(ringGeo, ringMat);
                polarRing.position.set(0, SPHERE_R * sign * 1.0, 0);
                polarRing.rotation.x = Math.PI / 2;
                this.polarHubGroup.add(polarRing);
                this.polarRings.push(polarRing);
            });

            // 北天极紫微星 (NCP · 天道中枢不动星)
            const ncpPos = this.poleDir.clone().multiplyScalar(SPHERE_R * 1.15);
            const starGeo = new THREE.SphereGeometry(0.12, 20, 20);
            const starMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            this.polarisMesh = new THREE.Mesh(starGeo, starMat);
            this.polarisMesh.position.copy(ncpPos);
            this.polarHubGroup.add(this.polarisMesh);

            // 紫微星微光双层天极光冕 (精致小巧，绝不遮天蔽日)
            const haloGeo = new THREE.SphereGeometry(0.24, 16, 16);
            const haloMat = new THREE.MeshBasicMaterial({
                color: 0xfde047,
                transparent: true,
                opacity: 0.45,
                blending: THREE.AdditiveBlending
            });
            this.polarisHalo = new THREE.Mesh(haloGeo, haloMat);
            this.polarisMesh.add(this.polarisHalo);

            const crownGeo = new THREE.TorusGeometry(0.22, 0.015, 8, 24);
            const crownMat = new THREE.MeshBasicMaterial({
                color: 0xf59e0b,
                transparent: true,
                opacity: 0.75
            });
            const crownRing = new THREE.Mesh(crownGeo, crownMat);
            crownRing.rotation.x = Math.PI / 4;
            this.polarisMesh.add(crownRing);

            // 精致小巧纯字星标
            this.polarisLabel = this.createMansionTextSprite("紫微星", "#ffffff");
            this.polarisLabel.scale.set(0.35, 0.35, 1);
            this.polarisLabel.position.copy(ncpPos).add(new THREE.Vector3(0, 0.30, 0));
            this.polarHubGroup.add(this.polarisLabel);
        }

        // 6. 北斗七星绕极 (Ursa Major / Big Dipper) —— 呼应用户图1灵魂要素！
        createBigDipper() {
            const grp = this.layerGroups.dipper;

            // 北斗七星相对北天极的星位分布
            const dipperData = [
                { name: "天枢", offset: new THREE.Vector3(1.3, -0.4, 0.8) },
                { name: "天璇", offset: new THREE.Vector3(1.8, -0.7, 1.4) },
                { name: "天玑", offset: new THREE.Vector3(2.5, -0.9, 1.1) },
                { name: "天权", offset: new THREE.Vector3(2.1, -0.6, 0.4) },
                { name: "玉衡", offset: new THREE.Vector3(2.8, -0.8, -0.3) },
                { name: "开阳", offset: new THREE.Vector3(3.4, -1.0, -0.9) },
                { name: "摇光", offset: new THREE.Vector3(4.1, -1.3, -1.4) }
            ];

            const ncpPos = this.poleDir.clone().multiplyScalar(SPHERE_R * 0.98);
            const points = [];

            dipperData.forEach((star, idx) => {
                const pos = ncpPos.clone().add(star.offset);
                points.push(pos);

                // 星核：纯净皓白微珠，在石青苍穹下如同夜明珠
                const sGeo = new THREE.SphereGeometry(0.06, 16, 16);
                const sMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
                const mesh = new THREE.Mesh(sGeo, sMat);
                mesh.position.copy(pos);
                grp.add(mesh);

                // 微型星芒：暖金微晕
                const hGeo = new THREE.SphereGeometry(0.12, 12, 12);
                const hMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending });
                mesh.add(new THREE.Mesh(hGeo, hMat));

                // 星名纯字微徽标 (纯白皓字配青石描边，高清晰)
                const badge = this.createMansionTextSprite(star.name, "#ffffff");
                badge.scale.set(0.24, 0.24, 1);
                badge.position.copy(pos).add(new THREE.Vector3(0, 0.18, 0));
                grp.add(badge);
            });

            // 斗勺四星闭环：天权 -> 天枢 (纯白银丝连线)
            const linePts = [
                points[0], points[1], points[2], points[3], points[0], // 勺身
                points[3], points[4], points[5], points[6]            // 勺柄
            ];
            const lineGeo = new THREE.BufferGeometry().setFromPoints(linePts);
            const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, linewidth: 1.5 });
            grp.add(new THREE.Line(lineGeo, lineMat));

            // 天璇 -> 天枢 延长 5 倍指极虚线 (纯阳赤金指极虚线)
            const dirPole = new THREE.Vector3().subVectors(points[0], points[1]).normalize();
            const poleTarget = points[0].clone().add(dirPole.multiplyScalar(2.2));
            const guideGeo = new THREE.BufferGeometry().setFromPoints([points[1], poleTarget]);
            const guideMat = new THREE.LineDashedMaterial({ color: 0xf59e0b, dashSize: 0.25, gapSize: 0.15, transparent: true, opacity: 0.75 });
            const guideLine = new THREE.Line(guideGeo, guideMat);
            guideLine.computeLineDistances();
            grp.add(guideLine);
        }

        // 7. 观测者地心立极：高雅清朗蔚蓝星球 (华夏九瀛大地 · 蔚蓝宝石海洋 + 青绿洲渚 + 天青大气层辉光)
        createObserverAndTaiji() {
            const grp = this.layerGroups.sphere;

            // 地球主体球体 (半径 0.38，黄金比例尺寸，小巧精致)
            const coreGeo = new THREE.SphereGeometry(0.38, 36, 36);

            // 程序化绘制高保真蔚蓝星球展开纹理 (512 x 256)
            const coreCanvas = document.createElement("canvas");
            coreCanvas.width = 512; coreCanvas.height = 256;
            const ctx = coreCanvas.getContext("2d");

            // 1. 深邃清澈的蔚蓝海洋渐变底色
            const seaGrad = ctx.createLinearGradient(0, 0, 0, 256);
            seaGrad.addColorStop(0, '#0c4a6e');    // 北冰洋深蓝
            seaGrad.addColorStop(0.25, '#0369a1');  // 中纬蔚蓝
            seaGrad.addColorStop(0.5, '#0284c7');  // 赤道湛蓝水色
            seaGrad.addColorStop(0.75, '#0369a1');
            seaGrad.addColorStop(1, '#0c4a6e');
            ctx.fillStyle = seaGrad;
            ctx.fillRect(0, 0, 512, 256);

            // 2. 绘制青绿山水大陆板块轮廓 (亚欧大陆、非洲、美洲等自然地形剪影)
            ctx.fillStyle = "#15803d"; // 苍翠大陆绿
            // 亚欧板块 (含华夏神州大地)
            ctx.beginPath();
            ctx.ellipse(320, 95, 85, 45, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#16a34a";
            ctx.beginPath();
            ctx.ellipse(345, 105, 55, 32, 0.2, 0, Math.PI * 2);
            ctx.fill();
            // 非洲板块
            ctx.fillStyle = "#ca8a04"; // 温润高原金褐
            ctx.beginPath();
            ctx.ellipse(265, 145, 40, 50, 0.1, 0, Math.PI * 2);
            ctx.fill();
            // 美洲板块
            ctx.fillStyle = "#15803d";
            ctx.beginPath();
            ctx.ellipse(135, 90, 48, 38, -0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(170, 165, 35, 55, 0.3, 0, Math.PI * 2);
            ctx.fill();
            // 澳洲
            ctx.beginPath();
            ctx.ellipse(395, 180, 28, 20, 0, 0, Math.PI * 2);
            ctx.fill();

            // 3. 南北极纯净白雪冰盖
            ctx.fillStyle = "#f8fafc";
            ctx.fillRect(0, 0, 512, 16);
            ctx.fillRect(0, 240, 512, 16);

            // 4. 大气轻柔白云流线气旋
            ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
            for (let i = 0; i < 7; i++) {
                ctx.beginPath();
                ctx.arc(60 + i * 70, 80 + Math.sin(i) * 25, 28, 0, Math.PI * 2);
                ctx.arc(90 + i * 70, 150 + Math.cos(i) * 30, 32, 0, Math.PI * 2);
                ctx.fill();
            }

            // 5. 纤细经纬度金线 (华夏赤经赤纬基准)
            ctx.strokeStyle = "rgba(253, 224, 71, 0.45)"; // 赤道金线
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(0, 128); ctx.lineTo(512, 128); ctx.stroke();
            // 经度网线
            for (let x = 0; x < 512; x += 64) {
                ctx.strokeStyle = "rgba(224, 242, 254, 0.20)";
                ctx.beginPath();
                ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
            }

            const coreTex = new THREE.CanvasTexture(coreCanvas);
            const coreMat = new THREE.MeshStandardMaterial({
                map: coreTex,
                roughness: 0.35,
                metalness: 0.15,
                emissive: 0x075985,
                emissiveIntensity: 0.25
            });
            // 统一地心太极天体专管组 (便于俯瞰地盘中五立极时全量隐退)
            this.earthCoreGroup = new THREE.Group();
            this.earthCoreGroup.visible = false; // 默认经纬骨架与地心球关闭，保证地盘绝对平整无杂物
            grp.add(this.earthCoreGroup);

            this.earthCore = new THREE.Mesh(coreGeo, coreMat);
            // 关键：将地球模型的自转轴与华夏浑天天轴 (36°N 正北中天极轴) 严格对齐锁定！
            this.earthCore.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), this.poleDir);
            this.earthCoreGroup.add(this.earthCore);

            // 天青色大气层边缘辉光 (Atmosphere Rim Glow，清透灵动如碧玉明珠)
            const atmoGeo = new THREE.SphereGeometry(0.42, 28, 28);
            const atmoMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.38,
                blending: THREE.AdditiveBlending
            });
            this.earthAtmo = new THREE.Mesh(atmoGeo, atmoMat);
            this.earthCore.add(this.earthAtmo);

            // 地平水准微光金环 (极小巧精致)
            const ringGeo = new THREE.RingGeometry(0.48, 0.54, 32);
            const ringMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.65
            });
            const coreRing = new THREE.Mesh(ringGeo, ringMat);
            coreRing.rotation.x = -Math.PI / 2;
            this.earthCoreGroup.add(coreRing);
        }

        // 8. 纤细立体十字轴与天门地户生化通衢 (纤巧通透，绝不塞满球心空间)
        createCrossAxesAndCorridor() {
            const grpAxes = this.layerGroups.axesCross;
            const grpCorr = this.layerGroups.corridor;

            const createSlimBar = (posA, posB, color, opacity = 0.65) => {
                const dist = posA.distanceTo(posB);
                const geo = new THREE.CylinderGeometry(0.020, 0.020, dist, 10);
                const mat = new THREE.MeshStandardMaterial({
                    color: color,
                    emissive: color,
                    emissiveIntensity: 0.1,
                    transparent: true,
                    opacity: opacity,
                    roughness: 0.3,
                    metalness: 0.6
                });
                const mesh = new THREE.Mesh(geo, mat);
                const mid = new THREE.Vector3().addVectors(posA, posB).multiplyScalar(0.5);
                mesh.position.copy(mid);
                mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(posB, posA).normalize());
                return mesh;
            };

            // 1. 白道十字 (地平面十字 · 秘色天青): 寅-申 与 巳-亥
            const pYin = getBranch3DPos(BRANCHES[2]);
            const pShen = getBranch3DPos(BRANCHES[8]);
            const pSi = getBranch3DPos(BRANCHES[5]);
            const pHai = getBranch3DPos(BRANCHES[11]);
            grpAxes.add(createSlimBar(pYin, pShen, 0x2b86a4, 0.45));

            // 2. 赤道十字 (熟朱砂红): 子-午 与 卯-酉
            const pZi = getBranch3DPos(BRANCHES[0]);
            const pWu = getBranch3DPos(BRANCHES[6]);
            const pMao = getBranch3DPos(BRANCHES[3]);
            const pYou = getBranch3DPos(BRANCHES[9]);
            grpAxes.add(createSlimBar(pZi, pWu, 0xb93826, 0.45));
            grpAxes.add(createSlimBar(pMao, pYou, 0xb93826, 0.45));

            // 3. 黄道十字 (四季赤金): 丑-未 与 辰-戌 (摒弃突兀俗绿)
            const pChou = getBranch3DPos(BRANCHES[1]);
            const pWei = getBranch3DPos(BRANCHES[7]);
            const pChen = getBranch3DPos(BRANCHES[4]);
            const pXu = getBranch3DPos(BRANCHES[10]);
            grpAxes.add(createSlimBar(pChou, pWei, 0xc59b4b, 0.45));
            grpAxes.add(createSlimBar(pChen, pXu, 0xc59b4b, 0.45));

            // 4. 天门-地户通衢轴 (金青生化轴 · 适度粗度 0.042)
            const corrDist = pSi.distanceTo(pHai);
            const corrGeo = new THREE.CylinderGeometry(0.042, 0.042, corrDist, 16);
            const corrMat = new THREE.MeshStandardMaterial({
                color: 0xd97706,
                emissive: 0xb45309,
                emissiveIntensity: 0.25,
                roughness: 0.2,
                metalness: 0.75
            });
            const corrMesh = new THREE.Mesh(corrGeo, corrMat);
            const corrMid = new THREE.Vector3().addVectors(pSi, pHai).multiplyScalar(0.5);
            corrMesh.position.copy(corrMid);
            corrMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3().subVectors(pHai, pSi).normalize());
            grpCorr.add(corrMesh);
        }

        // 9. 十二地支微标与精致发光玉珠 (小巧雅致，紧凑高贵，绝不遮挡天球)
                // 9. 十二地支微标与精致发光玉珠 (全量清晰标注十二地支方位与天象节点)
        createBranchesAndLabels() {
            const grpBranches = this.layerGroups.branches;
            const grpLabels = this.layerGroups.labels;
            this.branchMeshes = [];
            grpBranches.clear();
            grpLabels.clear();

            BRANCHES.forEach(b => {
                const pos = getBranch3DPos(b);

                // 发光实体宝珠 (半径 0.22，浑厚精巧)
                const sphereGeo = new THREE.SphereGeometry(0.22, 20, 20);
                const sphereMat = new THREE.MeshStandardMaterial({
                    color: b.color,
                    emissive: b.color,
                    emissiveIntensity: 0.25,
                    roughness: 0.15,
                    metalness: 0.75
                });
                const mesh = new THREE.Mesh(sphereGeo, sphereMat);
                mesh.position.copy(pos);
                mesh.userData = { type: "branch", branch: b };
                grpBranches.add(mesh);
                this.branchMeshes.push(mesh);
                this.interactiveObjects.push(mesh);

                // 十二地支全量醒目金石题签 (字大、深邃、清晰标出如“子位·冬至”、“丑位”、“寅位”、“卯位·春分”、“巳位·地户”等)
                const labelText = b.sub ? `${b.name}位·${b.sub}` : `${b.name}位`;
                const badge = this.createBranchBadge(labelText, b.color, !!b.sub);
                badge.position.copy(pos).add(new THREE.Vector3(0, 0.58, 0));
                grpLabels.add(badge);
            });
        }

        createMasterOrbitPlaques() {
            // 场景内不常驻悬挂大黑牌，避免遮挡俯瞰天轴极点与易经数理方阵，顶栏与点击天体随时提供详尽解析
            const grp = this.layerGroups.masterPlaques;
            if (grp) grp.clear();
        }

        // 10. 周天二十八星宿 (完全吸收《中国古星官图》正统传承 · 四象神兽恢弘星轨 · 璀璨发光宝石距星 · 醒目四象玉璧星牌)
                // 10. 周天二十八宿全景星官群像 (完全吸收《步天歌》《灵台秘苑》正统传承 · 145颗真实子星骨架 · 四象神兽恢弘天脉 · 四大天印)
                // 10. 周天二十八宿全景独立星官群像 (纯天体数理坐标 · 彻底剔除四象与跨宿连线 · 宿内连线颜色加深加粗 · 全量标注十二地支分野)
                // 10. 周天二十八宿第一视觉主体星官群像 (大号璀璨宝石星核 · 粗实立体发光骨架 · 极清金石大字题签 · 灵动星官微光晕)
                // 10. 周天二十八宿天文典范星官体系 (晶莹宝石星辰 · 几何透光星宿晶面 · 加深铜线骨架 · 悬空金石题签)
        create28MansionsRing() {
            const grp = this.layerGroups.mansions;
            grp.clear();
            const rMansions = SPHERE_R * 1.08;
            const ncpPos = this.poleDir.clone().multiplyScalar(SPHERE_R * 1.02);

            // 华夏二十八宿纯正理科星官字典 (严格对应十二地支分野 · 专属透光几何面定义)
            const MANSION_CONSTELLATIONS = {
                // 辰位二宿
                "角": { name: "角宿", branch: "辰位", color: "#38bdf8", lineColor: "#0284c7", dRaDec: [[0,0], [2.5, 10.5]], lines: [[0,1]], facets: [] },
                "亢": { name: "亢宿", branch: "辰位", color: "#38bdf8", lineColor: "#0284c7", dRaDec: [[0,0], [1.3, 3.8], [3.0, 6.3], [-1.7, -3.3]], lines: [[3,0], [0,1], [1,2]], facets: [] },

                // 卯位三宿
                "氐": { name: "氐宿", branch: "卯位", color: "#10b981", lineColor: "#059669", dRaDec: [[0,0], [6.2, 6.6], [5.2, -9.1], [10.7, 1.2]], lines: [[0,1], [1,3], [3,2], [2,0]], facets: [[0,1,3], [0,3,2]] },
                "房": { name: "房宿", branch: "卯位", color: "#10b981", lineColor: "#059669", dRaDec: [[0,0], [0.5, -3.1], [1.3, 3.5], [1.6, 6.3]], lines: [[1,0], [0,2], [2,3]], facets: [] },
                "心": { name: "心宿", branch: "卯位", color: "#ef4444", lineColor: "#dc2626", dRaDec: [[0,0], [-2.0, 0.8], [1.8, -1.6]], lines: [[1,0], [0,2]], facets: [] },

                // 寅位二宿
                "尾": { name: "尾宿", branch: "寅位", color: "#10b981", lineColor: "#059669", dRaDec: [[0,0], [1.4, 3.7], [3.9, -4.3], [5.4, -5.1], [9.4, -4.9], [12.9, -2.0], [14.4, -0.9], [10.3, 0.7], [9.6, 0.7]], lines: [[0,1], [0,2], [2,3], [3,4], [4,5], [5,6], [6,7], [7,8]], facets: [[2,3,4], [4,5,6], [6,7,8]] },
                "箕": { name: "箕宿", branch: "寅位", color: "#10b981", lineColor: "#059669", dRaDec: [[0,0], [3.7, 0.6], [4.5, -4.0], [1.5, -6.4]], lines: [[0,1], [1,2], [2,3], [3,0]], facets: [[0,1,2], [0,2,3]] },

                // 丑位二宿
                "斗": { name: "斗宿", branch: "丑位", color: "#60a5fa", lineColor: "#2563eb", dRaDec: [[0,0], [0.6, 1.6], [3.1, 5.9], [4.6, 0.7], [6.1, -0.7], [4.1, -2.9]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,1]], facets: [[1,2,3], [1,3,4], [1,4,5]] },
                "牛": { name: "牛宿", branch: "丑位", color: "#60a5fa", lineColor: "#2563eb", dRaDec: [[0,0], [-0.7, 2.3], [1.7, -0.7], [2.9, -3.3], [4.2, -4.1], [2.2, -3.0]], lines: [[1,0], [0,2], [2,3], [3,4], [4,5]], facets: [] },

                // 子位三宿
                "女": { name: "女宿", branch: "子位", color: "#38bdf8", lineColor: "#0284c7", dRaDec: [[0,0], [1.6, 0.7], [0.6, 3.5], [-1.7, 2.0]], lines: [[0,1], [1,2], [2,3], [3,0]], facets: [[0,1,2], [0,2,3]] },
                "虚": { name: "虚宿", branch: "子位", color: "#38bdf8", lineColor: "#0284c7", dRaDec: [[0,0], [1.6, 10.8]], lines: [[0,1]], facets: [] },
                "危": { name: "危宿", branch: "子位", color: "#38bdf8", lineColor: "#0284c7", dRaDec: [[0,0], [6.7, -3.6], [1.1, 0.9]], lines: [[0,1], [1,2], [2,0]], facets: [[0,1,2]] },

                // 亥位二宿
                "室": { name: "室宿", branch: "亥位", color: "#818cf8", lineColor: "#4f46e5", dRaDec: [[0,0], [-0.2, 12.8]], lines: [[0,1]], facets: [] },
                "壁": { name: "壁宿", branch: "亥位", color: "#818cf8", lineColor: "#4f46e5", dRaDec: [[0,0], [-1.2, 13.9]], lines: [[0,1]], facets: [] },

                // 戌位二宿
                "奎": { name: "奎宿", branch: "戌位", color: "#f8fafc", lineColor: "#d97706", dRaDec: [[0,0], [1.5, 4.2], [3.5, 7.8], [6.0, 9.5], [8.5, 7.5], [9.0, 4.0], [7.0, 1.2], [4.0, -1.0], [1.8, 0.5]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6], [6,7], [7,8], [8,0]], facets: [[0,1,8], [1,2,7], [2,3,6], [3,4,5]] },
                "娄": { name: "娄宿", branch: "戌位", color: "#f8fafc", lineColor: "#d97706", dRaDec: [[0,0], [3.1, 2.6], [-1.1, -1.5]], lines: [[0,1], [1,2], [2,0]], facets: [[0,1,2]] },

                // 酉位三宿
                "胃": { name: "胃宿", branch: "酉位", color: "#f8fafc", lineColor: "#d97706", dRaDec: [[0,0], [1.2, 0.6], [2.7, -0.5]], lines: [[0,1], [1,2]], facets: [] },
                "昴": { name: "昴宿", branch: "酉位", color: "#f8fafc", lineColor: "#d97706", dRaDec: [[0,0], [0.4, 0.2], [0.8, -0.1], [0.2, -0.3], [0.6, -0.4], [-0.2, 0.3], [-0.3, -0.2]], lines: [[0,1], [1,2], [2,4], [4,3], [3,6], [6,5], [5,0]], facets: [[0,1,2], [0,2,4], [0,4,3], [0,3,6], [0,6,5]] },
                "毕": { name: "毕宿", branch: "酉位", color: "#fbbf24", lineColor: "#d97706", dRaDec: [[0,0], [1.8, -2.7], [4.2, -3.2], [6.8, -1.5], [5.1, 0.8], [2.5, 2.1], [1.8, 5.0], [3.8, 7.2]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,0], [5,6], [6,7]], facets: [[0,1,5], [1,2,4], [2,3,4], [5,6,7]] },

                // 申位二宿
                "觜": { name: "觜宿", branch: "申位", color: "#f8fafc", lineColor: "#d97706", dRaDec: [[0,0], [0.6, -0.5], [0.9, -0.4]], lines: [[0,1], [1,2], [2,0]], facets: [[0,1,2]] },
                "参": { name: "参宿", branch: "申位", color: "#60a5fa", lineColor: "#2563eb", dRaDec: [[0,0], [0.6, 0.7], [1.2, 1.4], [-2.0, 9.4], [2.4, 7.7], [-2.3, -7.7], [2.2, -6.3], [0.2, -3.4], [0.3, -4.5], [0.4, -5.6]], lines: [[0,1], [1,2], [3,4], [4,6], [6,5], [5,3], [0,7], [7,8], [8,9]], facets: [[3,4,1], [4,6,1], [6,5,1], [5,3,1]] },

                // 未位二宿
                "井": { name: "井宿", branch: "未位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [-1.5, -2.3], [3.3, 0.4], [1.8, -1.9], [-4.2, 4.5], [-5.7, 2.2], [-0.9, 4.9], [-2.4, 2.6]], lines: [[0,1], [2,3], [4,5], [6,7], [0,2], [1,3], [4,6], [5,7]], facets: [[0,2,3], [0,3,1], [4,6,7], [4,7,5]] },
                "鬼": { name: "鬼宿", branch: "未位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [1.2, 1.4], [1.8, -1.0], [3.0, 0.4], [1.5, 0.2]], lines: [[0,1], [1,3], [3,2], [2,0]], facets: [[0,1,3], [0,3,2]] },

                // 午位三宿
                "柳": { name: "柳宿", branch: "午位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [1.8, 0.3], [3.4, -1.2], [4.8, -2.8], [3.2, -4.5], [1.2, -3.8], [-0.6, -2.5], [-1.2, -0.8]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6], [6,7], [7,0]], facets: [[0,1,7], [1,2,6], [2,3,5], [3,4,5]] },
                "星": { name: "星宿", branch: "午位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [1.2, -2.1], [2.8, -4.0], [3.9, -5.8], [2.2, -7.0], [0.5, -5.5], [-0.8, -3.8]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6]], facets: [] },
                "张": { name: "张宿", branch: "午位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [1.8, -1.5], [3.2, -3.8], [4.5, -6.0], [2.8, -7.5], [1.0, -5.2]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,0]], facets: [[0,1,5], [1,2,4], [2,3,4]] },

                // 巳位二宿
                "翼": { name: "翼宿", branch: "巳位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [2.2, -2.5], [4.8, -4.0], [7.5, -4.5], [9.8, -3.5], [12.0, -1.5], [13.5, 1.0], [11.0, 2.5]], lines: [[0,1], [1,2], [2,3], [3,4], [4,5], [5,6], [6,7]], facets: [] },
                "轸": { name: "轸宿", branch: "巳位", color: "#f87171", lineColor: "#dc2626", dRaDec: [[0,0], [2.5, 1.5], [3.8, -2.2], [1.2, -3.7], [5.5, -4.8]], lines: [[0,1], [1,2], [2,3], [3,0], [2,4]], facets: [[0,1,2], [0,2,3]] }
            };

            // 逐宿生成极具视觉识别度与设计感的独立星官实体
            MANSIONS_28.forEach((m) => {
                const cfg = MANSION_CONSTELLATIONS[m.name];
                const baseRa = m.ra;
                const baseDec = m.dec;
                const isHeart = (m.name === "心");
                const isOrion = (m.name === "参");
                const isAldebaran = (m.name === "毕");
                const isSpica = (m.name === "角");

                // 计算每颗星在天球上的真实球面三维坐标
                const starPositions = cfg.dRaDec.map((offset) => {
                    const ra = baseRa + offset[0];
                    const dec = baseDec + offset[1];
                    return getRaDecPos(ra, dec, rMansions);
                });

                const basePos = starPositions[0]; // 距星位置

                // 1. 星官几何透光微晶面 (Asterism Facet Mesh) —— 打眼立见星宿轮廓！
                if (cfg.facets && cfg.facets.length > 0) {
                    const facetPositions = [];
                    cfg.facets.forEach(([iA, iB, iC]) => {
                        const pA = starPositions[iA];
                        const pB = starPositions[iB];
                        const pC = starPositions[iC];
                        if (pA && pB && pC) {
                            facetPositions.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z);
                            // 双面可见
                            facetPositions.push(pA.x, pA.y, pA.z, pC.x, pC.y, pC.z, pB.x, pB.y, pB.z);
                        }
                    });

                    if (facetPositions.length > 0) {
                        const fGeo = new THREE.BufferGeometry();
                        fGeo.setAttribute("position", new THREE.Float32BufferAttribute(facetPositions, 3));
                        const fMat = new THREE.MeshBasicMaterial({
                            color: cfg.color,
                            transparent: true,
                            opacity: 0.16,
                            depthWrite: false,
                            blending: THREE.AdditiveBlending
                        });
                        grp.add(new THREE.Mesh(fGeo, fMat));
                    }
                }

                // 2. 渲染星官中所有恒星 (纯正矿物宝石色夜明珠 · 彻底告别死白反光大光斑)
                starPositions.forEach((pos, sIdx) => {
                    const isBase = (sIdx === 0);
                    let starR = isBase ? 0.16 : 0.095;
                    let starColor = cfg.color; // 采用纯正矿物宝石色，绝不死白！
                    let emissiveColor = cfg.lineColor;

                    if (isBase) {
                        if (isHeart) { starR = 0.24; starColor = "#ef4444"; emissiveColor = "#dc2626"; } // 心宿二纯阳大火
                        else if (isOrion) { starR = 0.20; starColor = "#60a5fa"; emissiveColor = "#2563eb"; }
                        else if (isAldebaran) { starR = 0.22; starColor = "#fbbf24"; emissiveColor = "#d97706"; }
                        else if (isSpica) { starR = 0.20; starColor = "#38bdf8"; emissiveColor = "#0284c7"; }
                    } else {
                        if (m.name === "参") {
                            if (sIdx === 3) { starR = 0.22; starColor = "#ef4444"; emissiveColor = "#dc2626"; } // 参宿四
                            if (sIdx === 6) { starR = 0.22; starColor = "#93c5fd"; emissiveColor = "#3b82f6"; } // 参宿七
                        }
                    }

                    const sGeo = new THREE.SphereGeometry(starR, 16, 16);
                    const sMat = new THREE.MeshStandardMaterial({
                        color: starColor,
                        emissive: emissiveColor,
                        emissiveIntensity: 0.50,
                        roughness: 0.25,
                        metalness: 0.60
                    });
                    const sMesh = new THREE.Mesh(sGeo, sMat);
                    sMesh.position.copy(pos);
                    sMesh.userData = { type: "mansion", mansion: m };
                    grp.add(sMesh);
                });

                // 3. 渲染每个宿本身内部的恒星骨架连线 (黄金比例精工圆柱，粗细 0.026，深邃纯实，形态毕现)
                if (cfg.lines && cfg.lines.length > 0) {
                    cfg.lines.forEach(([iA, iB]) => {
                        const pA = starPositions[iA];
                        const pB = starPositions[iB];
                        if (pA && pB) {
                            const dist = pA.distanceTo(pB);
                            const mid = pA.clone().add(pB).multiplyScalar(0.5);
                            const cylGeo = new THREE.CylinderGeometry(0.026, 0.026, dist, 6, 1, true);
                            const cylMat = new THREE.MeshStandardMaterial({
                                color: cfg.lineColor,
                                emissive: cfg.lineColor,
                                emissiveIntensity: 0.45,
                                roughness: 0.2,
                                metalness: 0.8
                            });
                            const cylMesh = new THREE.Mesh(cylGeo, cylMat);
                            cylMesh.position.copy(mid);
                            cylMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pB.clone().sub(pA).normalize());
                            grp.add(cylMesh);
                        }
                    });
                }

                // 4. 大号极清金石宿名大字题签 (端正悬浮于星宿外侧 1.15，彻底绝缘遮挡恒星，打眼立见！)
                const badge = this.createMansionTextSprite(cfg.name, cfg.branch, cfg.color);
                const badgeOffset = basePos.clone().normalize().multiplyScalar(1.15);
                badge.position.copy(basePos).add(badgeOffset);
                grp.add(badge);
            });
        }

        createCelestialBodies() {
            // 太阳 (黄道运行 · 大明日轮 · 金光四溢 · 挂载于黄道层保证恒常可见与随黄道解剖)
            const sunGeo = new THREE.SphereGeometry(0.30, 24, 24);
            const sunMat = new THREE.MeshStandardMaterial({
                color: 0xfef08a,
                emissive: 0xf59e0b,
                emissiveIntensity: 0.95,
                roughness: 0.15,
                metalness: 0.2
            });
            this.solarBody = new THREE.Mesh(sunGeo, sunMat);
            this.layerGroups.ecliptic.add(this.solarBody);

            // 太阳日冕光华光球 (AdditiveBlending 纯阳金焰)
            const sunGlowGeo = new THREE.SphereGeometry(0.48, 20, 20);
            const sunGlowMat = new THREE.MeshBasicMaterial({
                color: 0xf59e0b,
                transparent: true,
                opacity: 0.55,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            this.solarBody.add(new THREE.Mesh(sunGlowGeo, sunGlowMat));

            // 太阳视向光矢与赤纬垂直投影线 (地心 -> 太阳 -> 赤道垂足点)
            const rayPositions = new Float32Array(12); // 4 个顶点 (地心->太阳, 太阳->赤道垂足, 赤道垂足->地心)
            const rayGeo = new THREE.BufferGeometry();
            rayGeo.setAttribute('position', new THREE.BufferAttribute(rayPositions, 3));
            const rayMat = new THREE.LineBasicMaterial({
                color: 0xfde047,
                transparent: true,
                opacity: 0.72
            });
            this.solarRayLine = new THREE.Line(rayGeo, rayMat);
            this.solarRayLine.frustumCulled = false;
            this.layerGroups.ecliptic.add(this.solarRayLine);

            // 赤道垂足标记点 (揭示赤经 alpha 与赤纬 delta 分解)
            const footGeo = new THREE.SphereGeometry(0.11, 12, 12);
            const footMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.85 });
            this.solarEquatorialFoot = new THREE.Mesh(footGeo, footMat);
            this.layerGroups.ecliptic.add(this.solarEquatorialFoot);

            this.solarBody.userData = {
                type: "sun",
                name: "太阳 · 纯阳日轮",
                desc: "周岁行黄道360° · 统摄二十四节气、赤纬升降(±23.44°)与昼夜更替"
            };
            this.interactiveObjects.push(this.solarBody);

            // 月球 (水准白道圈运行 · 太阴月魄 · 挂载于白道层)
            const moonGeo = new THREE.SphereGeometry(0.18, 20, 20);
            const moonMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                emissive: 0x38bdf8,
                emissiveIntensity: 0.45,
                roughness: 0.25,
                metalness: 0.4
            });
            this.lunarBody = new THREE.Mesh(moonGeo, moonMat);
            this.layerGroups.lunar.add(this.lunarBody);

            // 月亮月华清辉晕轮
            const moonGlowGeo = new THREE.SphereGeometry(0.26, 16, 16);
            const moonGlowMat = new THREE.MeshBasicMaterial({
                color: 0x38bdf8,
                transparent: true,
                opacity: 0.38,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });
            this.lunarBody.add(new THREE.Mesh(moonGlowGeo, moonGlowMat));
            this.lunarBody.userData = {
                type: "moon",
                name: "太阴 · 月轮",
                desc: "一月行白道周天 · 统摄望舒潮汐与阴阳交泰"
            };
            if (this.lunarPath) {
                this.lunarBody.position.copy(this.lunarPath.getPointAt(0.5));
            }
        }

        // 12. 赤道流光脉冲与天门能量
        createEquatorFlowPulse() {
            const count = 120;
            const geo = new THREE.BufferGeometry();
            const posArray = new Float32Array(count * 3);
            const colArray = new Float32Array(count * 3);

            for (let i = 0; i < count; i++) {
                posArray[i * 3] = 0; posArray[i * 3 + 1] = 0; posArray[i * 3 + 2] = 0;
                colArray[i * 3] = 1.0; colArray[i * 3 + 1] = 0.35; colArray[i * 3 + 2] = 0.35;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(colArray, 3));

            const mat = new THREE.PointsMaterial({
                size: 0.35,
                map: this.starTexture,
                vertexColors: true,
                transparent: true,
                opacity: 0.85,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            });

            this.equatorPulses = new THREE.Points(geo, mat);
            this.layerGroups.equator.add(this.equatorPulses);

            // 天门地户能量梭
            const pGeo = new THREE.SphereGeometry(0.12, 16, 16);
            const pMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, blending: THREE.AdditiveBlending });
            this.corridorPulse = new THREE.Mesh(pGeo, pMat);
            this.layerGroups.corridor.add(this.corridorPulse);

            // 初始化地盘单元格平贴金石高亮系统 (纯正宋代金石微光，彻底清除冲天粗柱遮挡)
            this.initGroundHighlightSystem();
        }

        // 初始化地盘单元格平贴金石高亮系统 (双层工笔金线 + 暖金微光底色，高古雅致)
        initGroundHighlightSystem() {
            this.hexHighlightGroup = new THREE.Group();
            this.hexHighlightGroup.position.y = 0.003; // 贴地 0.003 单位，消除 z-fighting，平整典雅
            this.hexHighlightGroup.visible = false;
            this.scene.add(this.hexHighlightGroup);

            // 1. 底层面片：暖金半透明金石底色
            const hlGeo = new THREE.PlaneGeometry(1.0, 1.0);
            const hlMat = new THREE.MeshBasicMaterial({
                color: 0xf59e0b,
                transparent: true,
                opacity: 0.32,
                side: THREE.DoubleSide,
                depthWrite: false
            });
            this.hexHighlightMesh = new THREE.Mesh(hlGeo, hlMat);
            this.hexHighlightMesh.rotation.x = -Math.PI / 2;
            this.hexHighlightGroup.add(this.hexHighlightMesh);

            // 2. 顶层金线边框：刀刻般的工笔纯金边框线 (EdgesGeometry 保证线条锐利)
            const edgeGeo = new THREE.EdgesGeometry(hlGeo);
            const edgeMat = new THREE.LineBasicMaterial({
                color: 0xfef08a,
                transparent: true,
                opacity: 0.92,
                linewidth: 2.0,
                depthWrite: false
            });
            this.hexHighlightEdges = new THREE.LineSegments(edgeGeo, edgeMat);
            this.hexHighlightEdges.rotation.x = -Math.PI / 2;
            this.hexHighlightEdges.position.y = 0.0005; // 略微浮起，保证金线绝对清晰
            this.hexHighlightGroup.add(this.hexHighlightEdges);
        }

        // 纯数学绝对几何逆解：毫秒级精准反查地盘六十四卦卦位
        getHexagramByHitPoint(hitPoint) {
            if (!this.hexCellData || this.hexCellData.length === 0 || !hitPoint) return null;
            const diskR = SPHERE_R * 0.72;
            const size = 4096;
            const c = size / 2;
            const rMax = size * 0.485;
            const ratio = rMax / diskR;

            // 将三维世界击中点 (hitPoint.x, 0, hitPoint.z) 严格线性映射到 Canvas 像素坐标 (cx, cy)
            const cx = c + hitPoint.x * ratio;
            const cy = c + hitPoint.z * ratio;

            for (let i = 0; i < this.hexCellData.length; i++) {
                const cell = this.hexCellData[i];
                if (cx >= cell.x0 && cx <= cell.x1 && cy >= cell.y0 && cy <= cell.y1) {
                    return cell;
                }
            }
            return null;
        }

        // 触发卦格选中：地盘平贴金色边框高亮与右侧金石数理检查器联动
        triggerHexagramHighlight(cell) {
            // 用户指示：不需要点击或点击效果差，彻底移除任何歪斜黄色色块与高亮贴片，保持地盘与天球绝对工整纯净
            if (this.hexHighlightGroup) {
                this.hexHighlightGroup.visible = false;
            }
            return;
        }

        // 专为二十八宿四象神兽打造的高清金石玉璧星牌 (512x160 宽幅高清 Retina、深色半透明青玉底、工笔金边、四象专属矿物色，绝无截断，清晰醒目)
        createMansionTextSprite(mansionName, beastName, color = "#ffffff") {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = 512;
            const h = 160;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            // 1. 半透明温润青玉石底板 (微圆角 8px，高古沉稳)
            const pad = 12;
            ctx.fillStyle = "rgba(7, 25, 34, 0.88)";
            ctx.beginPath();
            ctx.roundRect ? ctx.roundRect(pad, pad, w - pad * 2, h - pad * 2, 8) : ctx.rect(pad, pad, w - pad * 2, h - pad * 2);
            ctx.fill();

            // 2. 四象专属矿物金石工笔边框
            ctx.strokeStyle = color;
            ctx.lineWidth = 4.5;
            ctx.stroke();

            // 内层微金极细线
            ctx.strokeStyle = "rgba(245, 158, 11, 0.55)";
            ctx.lineWidth = 1.8;
            ctx.strokeRect(pad + 6, pad + 6, w - pad * 2 - 12, h - pad * 2 - 12);

            // 3. 宿名大字 (如 "角宿"、"心宿"、"参宿"、"斗宿")
            ctx.font = "bold 68px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "left";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#ffffff";
            ctx.fillText(`${mansionName}宿`, pad + 24, h / 2);

            // 4. 四象神兽所属副标 (如 "苍龙"、"玄武"、"白虎"、"朱雀")
            ctx.font = "bold 44px 'Noto Serif SC', sans-serif";
            ctx.textAlign = "right";
            ctx.fillStyle = color;
            ctx.fillText(beastName, w - pad - 24, h / 2);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            texture.minFilter = THREE.LinearMipmapLinearFilter;
            texture.magFilter = THREE.LinearFilter;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(1.15, 0.36, 1);
            return sprite;
        }

        // 专为十二地支关键枢纽打造的【纯净透空金石铭文】(无碍眼底板 · 纯字如浮雕金文，彻底告别白色方块)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        createBranchBadge(text, color = "#0f172a", hasSub = false) {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = hasSub ? 420 : 260;
            const h = 150;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            // 墨玉微透明底衬
            ctx.fillStyle = "rgba(7, 25, 34, 0.92)";
            ctx.beginPath();
            ctx.roundRect(12, 10, w - 24, h - 20, 12);
            ctx.fill();

            // 双层外框 (四正朱砂红/四季赤金/四维冰蓝)
            ctx.strokeStyle = color;
            ctx.lineWidth = 3.6;
            ctx.stroke();

            ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(20, 18, w - 40, h - 36);

            // 宋刻大字
            ctx.font = "900 64px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.strokeStyle = "#020617";
            ctx.lineWidth = 9;
            ctx.strokeText(text, w / 2, h / 2);
            ctx.fillStyle = color;
            ctx.fillText(text, w / 2, h / 2);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(hasSub ? 1.15 : 0.75, 0.42, 1);
            return sprite;
        }

        // 专为三大坐标系与天轴打造的【皇家钦天监金石官板大牌】(Master Orbit Plaque · 玄墨鎏金修长官牌，雅致内敛)
        createMasterPlaqueSprite(title, subtitle, accentColor = "#b45309", titleColor = "#ffffff", borderColor = "#c59b4b", badgeWidth = 600) {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = badgeWidth;
            const h = 180;
            canvas.width = w;
            canvas.height = h;

            // 1. 深墨青铜半透明玄石底板 (近直角 3px，沉静高古)
            ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            ctx.fillStyle = "rgba(10, 19, 29, 0.88)";
            ctx.beginPath();
            ctx.roundRect(6, 6, w - 12, h - 12, 3);
            ctx.fill();

            // 2. 鎏金双细线金石框
            ctx.shadowColor = "transparent";
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = 3.0;
            ctx.stroke();

            ctx.strokeStyle = "rgba(197, 155, 75, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(14, 14, w - 28, h - 28);

            // 左侧色彩标引小铜牌
            ctx.fillStyle = accentColor;
            ctx.fillRect(20, 24, 10, h - 48);

            // 3. 主标题 (专属矿物色字身)
            ctx.fillStyle = titleColor;
            ctx.font = "bold 46px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(title, w / 2 + 8, h / 2 - 20);

            // 4. 副标题 (淡泥金米色)
            ctx.font = "bold 26px 'Noto Serif SC', sans-serif";
            ctx.fillStyle = "#e5c17d";
            ctx.fillText(subtitle, w / 2 + 8, h / 2 + 32);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: false
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(1.85, 0.55, 1);
            return sprite;
        }

        // 制作极简微型徽标 (向后兼容通用)
        createCompactBadge(text, color = "#0f172a", isTiny = false, isSpecial = false) {
            return this.createBranchBadge(text, color, !isTiny);
        }

        bindEvents() {
            // 核心尺寸智能适应：动态 FOV 补偿与相机自适应，保证天球在任何窗口尺寸下恒定居中且不被切边！
            this.handleResize = () => {
                const w = this.container.clientWidth || window.innerWidth;
                const h = this.container.clientHeight || (window.innerHeight - 60);
                this.width = Math.max(w, 320);
                this.height = Math.max(h, 240);
                if (this.camera && this.renderer) {
                    const aspect = this.width / this.height;
                    // 当窗口较窄（如分屏/窄屏时），自动拉大 FOV，保证天球在视场正中，绝不切边
                    if (aspect < 1.0) {
                        this.camera.fov = Math.min(46, 28 / aspect);
                    } else if (aspect < 1.35) {
                        this.camera.fov = 28 * (1.25 / aspect);
                    } else {
                        this.camera.fov = 28;
                    }
                    this.camera.aspect = aspect;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setSize(this.width, this.height, true);
                }
            };

            window.addEventListener("resize", this.handleResize);

            if (window.ResizeObserver) {
                const ro = new ResizeObserver(() => {
                    this.handleResize();
                });
                ro.observe(this.container);
            }

            // 防御性重排延迟：50ms, 200ms, 600ms
            setTimeout(() => this.handleResize(), 50);
            setTimeout(() => this.handleResize(), 200);
            setTimeout(() => this.handleResize(), 600);

            // 左侧面板折叠与展开
            const leftPanel = document.getElementById("hud-left-panel");
            const btnCloseLeft = document.getElementById("btn-close-left-panel");
            const btnShowLeft = document.getElementById("btn-show-left-panel");

            // 右侧面板折叠与展开
            const rightPanel = document.getElementById("hud-right-panel");
            const btnCloseRight = document.getElementById("btn-close-right-panel");
            const btnShowRight = document.getElementById("btn-show-right-panel");

            this.collapsePanel = (side, collapse) => {
                if (side === "left") {
                    leftPanel?.classList.toggle("collapsed", collapse);
                    if (btnShowLeft) btnShowLeft.style.display = collapse ? "flex" : "none";
                } else if (side === "right") {
                    rightPanel?.classList.toggle("collapsed", collapse);
                    if (btnShowRight) btnShowRight.style.display = collapse ? "flex" : "none";
                }
            };

            btnCloseLeft?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("left", true);
            });
            btnShowLeft?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("left", false);
            });

            btnCloseRight?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("right", true);
            });
            btnShowRight?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("right", false);
            });

            // 全屏切换按钮
            const btnFs = document.getElementById("btn-fullscreen-toggle");
            if (btnFs) {
                btnFs.addEventListener("click", () => {
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen().catch(err => {
                            console.warn("Fullscreen request error:", err);
                        });
                        btnFs.textContent = "✕ 退出";
                    } else {
                        document.exitFullscreen();
                        btnFs.textContent = "全屏";
                    }
                });
            }

            document.getElementById("btn-floating-fs-exit")?.addEventListener("click", () => {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            });

            // 顶栏动态爆炸解剖按钮
            const btnExplode = document.getElementById("btn-toggle-explode");
            if (btnExplode) {
                btnExplode.addEventListener("click", () => {
                    this.exploded = !this.exploded;
                    btnExplode.classList.toggle("active", this.exploded);
                    btnExplode.textContent = this.exploded ? "⛶ 合一还原" : "⛶ 动态解剖";
                    if (this.exploded) this.autoSpin = false;
                });
            }

            // 顶栏复位按钮
            const resetCamHandler = () => {
                this.flyCameraTo(new THREE.Vector3(20.0, 13.0, 18.0));
                this.controls.target.set(0, 0, 0);
                document.querySelectorAll(".hud-btn").forEach(b => {
                    if (b.id && b.id.startsWith("btn-view-")) b.classList.remove("active");
                });
                document.getElementById("btn-view-default")?.classList.add("active");
            };
            document.getElementById("btn-reset-cam-top")?.addEventListener("click", resetCamHandler);

            // 关闭底部抽屉
            document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
                this.hideDetailCard();
            });

            const hudCard = document.getElementById("hud-detail-card");
            if (hudCard) {
                // 鼠标移入卡片时清除定时器，保证用户静心阅读，不被自动关闭打扰
                hudCard.addEventListener("mouseenter", () => {
                    if (this.detailCardTimer) {
                        clearTimeout(this.detailCardTimer);
                        this.detailCardTimer = null;
                    }
                });
                // 鼠标移出卡片时，重新启动 2.5 秒延迟关闭
                hudCard.addEventListener("mouseleave", () => {
                    if (hudCard.classList.contains("active")) {
                        if (this.detailCardTimer) clearTimeout(this.detailCardTimer);
                        this.detailCardTimer = setTimeout(() => {
                            this.hideDetailCard();
                        }, 2500);
                    }
                });
            }

            // 用户在 3D 场景中开始旋转、缩放或平移视角时，自动关闭卡片并收拢侧边栏，将纯净无遮挡的视野还给用户
            if (this.controls) {
                this.controls.addEventListener("start", () => {
                    this.hideDetailCard();
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                });
            }

            this.container.addEventListener("mousemove", (e) => {
                const rect = this.container.getBoundingClientRect();
                this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                this.checkRaycast();
            });

            // 用户指示：不需要点击，点击效果差，零弹窗、零黄色方块干扰，纯粹呈现浑天仪数理
            this.container.addEventListener("click", () => {
                // 点击场景空白或任意位置，统一隐退任何多余面板与高亮，保证视野绝对空灵纯净
                this.hideDetailCard();
                if (this.hexHighlightGroup) this.hexHighlightGroup.visible = false;
                this.collapsePanel("left", true);
                this.collapsePanel("right", true);
            });

            // 检查器内部对焦按钮监听
            document.getElementById("btn-focus-current")?.addEventListener("click", () => {
                if (this.currentFocusPos) {
                    this.flyCameraTo(this.currentFocusPos);
                if (id !== "btn-view-top") { this.isTopViewActive = false; this.camera.up.set(0, 1, 0); }
                }
            });

            // 全屏状态改变监听 (响应Esc退出或系统全屏变化，自适应收拢与重置比例)
            document.addEventListener("fullscreenchange", () => {
                const isFs = !!document.fullscreenElement;
                const btnFs = document.getElementById("btn-fullscreen-toggle");
                if (btnFs) btnFs.textContent = isFs ? "✕ 退出" : "全屏";
                if (isFs) {
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
                setTimeout(() => this.onWindowResize(), 100);
            });

            // 页面加载 3 秒后，自动优雅折叠两侧面板，还给用户开阔纯净的浑天仪全貌
            setTimeout(() => {
                if (!this.userManuallyToggled) {
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
            }, 3000);

            // 5 大预设视角 (饱满近景平远，绝对清晰)
            this.setupViewButton("btn-view-default", new THREE.Vector3(0.001, 14.5, 23.5)); // 正南中天俯视浑天等角全貌 (文字端正，全景开阔)
            this.setupViewButton("btn-view-horizon", new THREE.Vector3(0.01, 1.2, 24.5));  // 测站水准平视
            this.setupViewButton("btn-view-top", new THREE.Vector3(0.0001, 18.5, 0.0001)); // 紫微极轴俯瞰 (正北朝上，透视地平全景，彻底零遮挡)
            this.setupViewButton("btn-view-ecliptic", new THREE.Vector3(26.0, 0.01, 0.0)); // 黄赤交角正视
            this.setupViewButton("btn-view-tianmen", new THREE.Vector3(21.0 * Math.cos(RAD_TIANMEN_DIHU), 5.5, 21.0 * Math.sin(RAD_TIANMEN_DIHU))); // 天门地户通衢

            // 4 大四象天区对焦切换
            const beastFocusMap = {
                "btn-focus-dragon": { pos: new THREE.Vector3(15.0, 5.0, 16.0), name: "东方苍龙七宿 (春生木德)", tag: "东方苍龙", desc: "角、亢、氐、房、心、尾、箕七宿 · 龙起于东方春雷萌动 · 苍龙之角立天门 · 统摄木气生化", meta1: "春分卯位至大暑", meta2: "大辰心宿二火星", meta3: "天赤道主要星野" },
                "btn-focus-turtle": { pos: new THREE.Vector3(-4.0, 16.0, -17.0), name: "北方玄武七宿 (冬藏水德)", tag: "北方玄武", desc: "斗、牛、女、虚、危、室、壁七宿 · 龟蛇盘绕极北冬夜 · 南斗六星延寿算 · 统摄阴凝万物归藏", meta1: "冬至子位至立春", meta2: "天府南斗六星", meta3: "玄水太极所居" },
                "btn-focus-tiger":  { pos: new THREE.Vector3(-18.0, 6.0, 7.0),  name: "西方白虎七宿 (秋敛金德)", tag: "西方白虎", desc: "奎、娄、胃、昴、毕、觜、参七宿 · 西陆中天星芒肃杀 · 参伐三辰坐正赤道 · 统摄秋收白金武库", meta1: "秋分酉位霜天净", meta2: "雨师毕宿旄头昴", meta3: "天之仓廪兵戈" },
                "btn-focus-bird":   { pos: new THREE.Vector3(6.0, -5.0, 19.0),  name: "南方朱雀七宿 (夏长火德)", tag: "南方朱雀", desc: "井、鬼、柳、星、张、翼、轸七宿 · 丹鸟展翼中天大明 · 井宿周天最广达三十三度 · 统摄离火夏长盛德", meta1: "夏至午位大明中", meta2: "天门玉井积尸鬼", meta3: "盛德大业之象" }
            };

            for (const btnId in beastFocusMap) {
                const btn = document.getElementById(btnId);
                if (btn) {
                    btn.addEventListener("click", () => {
                        const item = beastFocusMap[btnId];
                        this.flyCameraTo(item.pos);
                        this.isTopViewActive = false;
                        this.camera.up.set(0, 1, 0);
                        this.showDetailCard({ 
                            type: "beast", 
                            name: item.name, 
                            tag: item.tag, 
                            desc: item.desc,
                            meta1: item.meta1,
                            meta2: item.meta2,
                            meta3: item.meta3
                        });
                        // 视角对焦后，面板自动收回去
                        setTimeout(() => this.collapsePanel("left", true), 500);
                    });
                }
            }

            // 易经数理地盘模式切换
            const btnHex64 = document.getElementById("btn-ground-hex64");
            const btnLuoshu81 = document.getElementById("btn-ground-luoshu81");
            const btnTaiyi = document.getElementById("btn-ground-taiyi");
            if (btnHex64) btnHex64.addEventListener("click", () => this.setGroundMode("hex64"));
            if (btnLuoshu81) btnLuoshu81.addEventListener("click", () => this.setGroundMode("luoshu81"));
            if (btnTaiyi) btnTaiyi.addEventListener("click", () => this.setGroundMode("taiyi"));

            const btnSpin = document.getElementById("btn-toggle-spin");
            if (btnSpin) {
                btnSpin.addEventListener("click", () => {
                    this.autoSpin = !this.autoSpin;
                    btnSpin.classList.toggle("active", this.autoSpin);
                    btnSpin.textContent = `天球巡航: ${this.autoSpin ? "开启" : "暂停"}`;
                });
            }

            const btnOrbit = document.getElementById("btn-toggle-orbit");
            if (btnOrbit) {
                btnOrbit.addEventListener("click", () => {
                    this.orbitMotion = !this.orbitMotion;
                    btnOrbit.classList.toggle("active", this.orbitMotion);
                    btnOrbit.textContent = `日月流转: ${this.orbitMotion ? "开启" : "暂停"}`;
                });
            }

            const btnSpeed = document.getElementById("btn-speed-toggle");
            if (btnSpeed) {
                btnSpeed.addEventListener("click", () => {
                    if (this.speedMultiplier === 1.0) this.speedMultiplier = 2.0;
                    else if (this.speedMultiplier === 2.0) this.speedMultiplier = 4.0;
                    else if (this.speedMultiplier === 4.0) this.speedMultiplier = 0.5;
                    else this.speedMultiplier = 1.0;
                    btnSpeed.textContent = `速度: ${this.speedMultiplier}x`;
                });
            }

            const btnReset = document.getElementById("btn-reset-cam");
            if (btnReset) {
                btnReset.addEventListener("click", () => {
                    this.flyCameraTo(new THREE.Vector3(25.0, 15.0, 29.0));
                });
            }

            // 右侧图层开关
            const toggles = document.querySelectorAll(".hud-toggle-item");
            toggles.forEach(item => {
                item.addEventListener("click", () => {
                    const layer = item.getAttribute("data-layer");
                    if (this.layers[layer] !== undefined) {
                        this.layers[layer] = !this.layers[layer];
                        item.classList.toggle("checked", this.layers[layer]);
                        if (this.layerGroups[layer]) {
                            this.layerGroups[layer].visible = this.layers[layer];
                        }
                    }
                });
            });

            this.bindTopCapsules();
            this.bindTimelineAndDashboardEvents();
        }

        setupViewButton(id, targetPos) {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener("click", () => {
                document.querySelectorAll(".hud-btn").forEach(b => {
                    if (b.id && b.id.startsWith("btn-view-")) b.classList.remove("active");
                });
                btn.classList.add("active");

                if (id === "btn-view-top") {
                    this.isTopViewActive = true;
                    // 极轴俯瞰：正北朝上，智能自动隐藏中心紫微星、天轴、通衢粗轴、立体十字轴、地心球与北斗七星
                    this.camera.up.set(0, 0, -1); // 极轴俯瞰：严格上南(午)下北(子)、左东(卯)右西(酉)，文字100%端正立起
                    this.autoSpin = false;
                    const btnSpin = document.getElementById("btn-toggle-spin");
                    if (btnSpin) {
                        btnSpin.classList.remove("active");
                        btnSpin.textContent = "天球巡航: 暂停";
                    }
                    if (this.polarHubGroup) this.polarHubGroup.visible = false;
                    if (this.earthCoreGroup) this.earthCoreGroup.visible = false;
                    if (this.layerGroups.dipper) this.layerGroups.dipper.visible = false;
                    if (this.layerGroups.corridor) this.layerGroups.corridor.visible = false;
                    if (this.layerGroups.axesCross) this.layerGroups.axesCross.visible = false;
                    if (this.layerGroups.masterPlaques) this.layerGroups.masterPlaques.visible = false;
                    document.querySelector('.hud-toggle-item[data-layer="dipper"]')?.classList.remove("checked");
                } else {
                    this.isTopViewActive = false;
                    this.camera.up.set(0, 1, 0);
                    if (this.polarHubGroup) this.polarHubGroup.visible = this.layers.sphere;
                    if (this.earthCoreGroup) this.earthCoreGroup.visible = this.layers.sphere;
                    if (this.layerGroups.dipper) {
                        this.layerGroups.dipper.visible = this.layers.dipper;
                        if (this.layers.dipper) {
                            document.querySelector('.hud-toggle-item[data-layer="dipper"]')?.classList.add("checked");
                        }
                    }
                    if (this.layerGroups.corridor) this.layerGroups.corridor.visible = this.layers.corridor;
                    if (this.layerGroups.axesCross) this.layerGroups.axesCross.visible = this.layers.axesCross;
                    if (this.layerGroups.masterPlaques) this.layerGroups.masterPlaques.visible = this.layers.masterPlaques;
                }

                this.flyCameraTo(targetPos);
                if (id !== "btn-view-top") { this.isTopViewActive = false; this.camera.up.set(0, 1, 0); }
                // 视角切换后，面板自动收回去，将全貌展现给用户
                setTimeout(() => this.collapsePanel("left", true), 500);
            });
        }

        bindTopCapsules() {
            const map = {
                "cap-equator": { 
                    type: "orbit", 
                    name: "天赤道圈 (Celestial Equator)", 
                    desc: "倾角 54° · 垂直于南北天轴 · 专属子午卯酉四正十字 · 代表天 · 太阳周日昼夜律",
                    camPos: new THREE.Vector3(20.0, 13.0, 18.0)
                },
                "cap-ecliptic": { 
                    type: "orbit", 
                    name: "黄道圈 (Ecliptic)", 
                    desc: "相对天赤道交角 23.44° · 专属辰戌丑未四季墓土十字 · 代表地 · 统摄四季二十四节气与圭表测影",
                    camPos: new THREE.Vector3(26.0, 0.01, 0.0)
                },
                "cap-lunar": { 
                    type: "orbit", 
                    name: "测站水准地平圈 (太乙九宫)", 
                    desc: "《易经数理秘笈》核心：水准地平面向外扩展与天球相交大圈 · 太乙神数九宫立极 · 专属寅申巳亥四维",
                    camPos: new THREE.Vector3(0.01, 1.2, 24.5)
                },
                "cap-tianmen": { 
                    type: "orbit", 
                    name: "天门(亥)-地户(巳)通衢大轴", 
                    desc: "西北乾宫天门与东南巽宫地户 · 对穿地心太极的三维生化通道",
                    camPos: new THREE.Vector3(21.0 * Math.cos(RAD_TIANMEN_DIHU), 5.5, 21.0 * Math.sin(RAD_TIANMEN_DIHU))
                },
                "cap-axis": { 
                    type: "orbit", 
                    name: "正北天轴贯穿与紫微极星", 
                    desc: "天道旋转中枢 · 垂直天赤道面 · 北天极紫微星常居其所 · 北斗七星绕极而转 · 统摄周天入宿度辐射网",
                    camPos: new THREE.Vector3(0.01, 28.0, 0.01)
                }
            };

            for (const id in map) {
                const el = document.getElementById(id);
                if (el) {
                    el.addEventListener("click", () => {
                        const data = map[id];
                        this.showDetailCard(data);
                        if (data.camPos) {
                            this.flyCameraTo(data.camPos);
                            this.isTopViewActive = false;
                            this.camera.up.set(0, 1, 0);
                        }
                    });
                }
            }
        }

        flyCameraTo(targetPos) {
            this.targetCamPos = targetPos.clone();
        }

        checkRaycast() {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.interactiveObjects, true);

            if (intersects.length > 0) {
                const hit = intersects[0];
                let obj = hit.object;

                // 若命中地盘且当前处于 hex64 模式，使用纯数学空间几何绝对逆解快速精准拾取 64 卦
                if (obj === this.groundDisk && hit.point && this.groundMode === "hex64") {
                    const cell = this.getHexagramByHitPoint(hit.point);
                    if (cell) {
                        this.hoveredCell = cell;
                        this.hoveredNode = { userData: { type: "hexagram_cell", cell } };
                        document.body.style.cursor = "pointer";
                        return;
                    }
                }

                while (obj && !obj.userData.type && obj.parent) {
                    obj = obj.parent;
                }

                if (obj && obj.userData.type) {
                    this.hoveredNode = obj;
                    document.body.style.cursor = "pointer";
                    return;
                }
            }

            this.hoveredCell = null;
            this.hoveredNode = null;
            document.body.style.cursor = "default";
        }

        hideDetailCard() {
            const hintEl = document.getElementById("hud-bottom-hint");
            if (hintEl) {
                hintEl.textContent = "华夏浑天架构：天赤道平水立极 · 23.44° 黄赤交角 · 鼠标左键 360° 旋转 · 滚轮缩放 · 右键平移";
                hintEl.style.color = "#475569";
                hintEl.style.borderColor = "rgba(180, 83, 9, 0.40)";
            }
        }

        showDetailCard(data) {
            const hintEl = document.getElementById("hud-bottom-hint");
            if (!hintEl) return;

            hintEl.style.color = "#9a3412";
            hintEl.style.borderColor = "rgba(180, 83, 9, 0.85)";

            if (data.type === "hexagram") {
                const cell = data.cell;
                const m = data.meta || HEX_DATABASE[cell.num] || {
                    name: cell.name,
                    symbol: "䷀",
                    fullName: cell.name + "卦",
                    up: "天道",
                    down: "地道",
                    desc: "周易六十四卦象数节点。",
                    branch: "子",
                    deg: "90°",
                    sysLabel: "天赤道圈"
                };
                const sideNameMap = { north: "正北", south: "正南", east: "正东", west: "正西" };
                const sideStr = sideNameMap[cell.side] || "四正";
                hintEl.textContent = `【第${cell.num}卦 · ${m.fullName} ${m.symbol}】上卦【${m.up}】下卦【${m.down}】 · 位于第${cell.layer}层回廊 · ${m.branch}位 (${sideStr}) · 周天方位: ${m.deg || (cell.num * 5.625).toFixed(1) + "°"} · ${m.desc}`;

                this.currentFocusPos = new THREE.Vector3(cell.worldCenterX * 0.8, 12.0, cell.worldCenterZ * 0.8 + 2.0);
            } else if (data.type === "branch") {
                const b = data.branch;
                const sysMap = { equator: "天赤道四正", ecliptic: "黄道四季土", lunar: "白道四维(地平)" };
                hintEl.textContent = `【十二地支 · ${b.name}位】坐标归属: ${sysMap[b.sys]} · 方位角: ${b.angle}° · 律吕气数: ${b.desc}`;
                this.currentFocusPos = null;
            } else if (data.type === "mansion") {
                const m = data.mansion;
                hintEl.textContent = `【二十八宿 · ${m.name}宿】四象: ${m.beast} · 距星: ${m.star} · 赤经: ${m.ra.toFixed(1)}° · 入宿度: ${m.span} · 分野: ${m.fenye} · 十二星次: ${m.ci}`;
                this.currentFocusPos = null;
            } else {
                hintEl.textContent = `【${data.name || "坐标系统"}】${data.desc || "华夏浑天立体天球仪参数基准"}`;
                this.currentFocusPos = null;
            }
        }

        // 专为二十八宿打造的纯字雅致星标 (高清放大 2.3 倍！256px 高清 Retina 字体、纯白字身+深色工笔双重描边，即使在远视距下也极度醒目)
                // 专为二十八宿打造的宋刻双行金石悬空题签 (高清晰宋刻真字、微透明墨玉底衬、金色双线微边)
        createMansionTextSprite(mainTitle, subTitle = "", color = "#ffffff") {
            // 参数智能兼容判断
            if (typeof subTitle === "string" && (subTitle.startsWith("#") || subTitle.startsWith("rgb"))) {
                color = subTitle;
                subTitle = "";
            }

            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = 320;
            const h = subTitle ? 160 : 120;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            if (subTitle) {
                // 微透明墨玉印章底衬 (典雅沉稳，绝不遮天蔽日)
                ctx.fillStyle = "rgba(7, 25, 34, 0.75)";
                ctx.beginPath();
                ctx.roundRect(16, 12, w - 32, h - 24, 10);
                ctx.fill();

                // 外层四象矿物彩边
                ctx.strokeStyle = color;
                ctx.lineWidth = 2.0;
                ctx.stroke();

                // 内层金石微金边框
                ctx.strokeStyle = "rgba(245, 158, 11, 0.40)";
                ctx.lineWidth = 0.8;
                ctx.strokeRect(22, 18, w - 44, h - 36);

                // 第一行：主宿名 (如“角宿”、“心宿”，大号宋刻大楷)
                ctx.font = "900 48px 'Noto Serif SC', 'KaiTi', serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.strokeStyle = "#020617";
                ctx.lineWidth = 6;
                ctx.strokeText(mainTitle, w / 2, 54);
                ctx.fillStyle = "#ffffff";
                ctx.fillText(mainTitle, w / 2, 54);

                // 第二行：副名 (如“苍龙之角”、“大火龙心”)
                ctx.font = "bold 26px 'Noto Serif SC', 'KaiTi', serif";
                ctx.strokeStyle = "#020617";
                ctx.lineWidth = 4;
                ctx.strokeText(subTitle, w / 2, 108);
                ctx.fillStyle = color;
                ctx.fillText(subTitle, w / 2, 108);
            } else {
                // 单行纯字微标
                ctx.font = "900 68px 'Noto Serif SC', 'KaiTi', serif";
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.strokeStyle = "rgba(2, 6, 23, 0.95)";
                ctx.lineWidth = 10;
                ctx.strokeText(mainTitle, w / 2, h / 2);
                ctx.fillStyle = color || "#ffffff";
                ctx.fillText(mainTitle, w / 2, h / 2);
            }

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(subTitle ? 0.56 : 0.42, subTitle ? 0.28 : 0.21, 1);
            return sprite;
        }

        // 专为四象天区打造的【华夏四象天帝金石大印】(气宇轩昂，四方镇守天印)
        createBeastSealSprite(title, sub, color = "#ffffff") {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = 420;
            const h = 180;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            // 墨玉厚底印章
            ctx.fillStyle = "rgba(7, 25, 34, 0.88)";
            ctx.beginPath();
            ctx.roundRect(14, 14, w - 28, h - 28, 12);
            ctx.fill();

            // 双层金石边框
            ctx.strokeStyle = color;
            ctx.lineWidth = 3.2;
            ctx.stroke();

            ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(22, 22, w - 44, h - 44);

            // 主标题：四象神兽大名
            ctx.font = "900 56px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.strokeStyle = "#020617";
            ctx.lineWidth = 8;
            ctx.strokeText(title, w / 2, 64);
            ctx.fillStyle = "#ffffff";
            ctx.fillText(title, w / 2, 64);

            // 副标题：司职与律令
            ctx.font = "bold 26px 'Noto Serif SC', 'KaiTi', serif";
            ctx.strokeStyle = "#020617";
            ctx.lineWidth = 4;
            ctx.strokeText(sub, w / 2, 124);
            ctx.fillStyle = color;
            ctx.fillText(sub, w / 2, 124);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(1.15, 0.50, 1);
            return sprite;
        }

        // 专为十二地支关键枢纽打造的【纯净透空金石铭文】(无碍眼底板 · 纯字如浮雕金文，彻底告别白色方块)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        createBranchBadge(text, color = "#0f172a", hasSub = false) {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = hasSub ? 420 : 260;
            const h = 150;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            // 墨玉微透明底衬
            ctx.fillStyle = "rgba(7, 25, 34, 0.92)";
            ctx.beginPath();
            ctx.roundRect(12, 10, w - 24, h - 20, 12);
            ctx.fill();

            // 双层外框 (四正朱砂红/四季赤金/四维冰蓝)
            ctx.strokeStyle = color;
            ctx.lineWidth = 3.6;
            ctx.stroke();

            ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(20, 18, w - 40, h - 36);

            // 宋刻大字
            ctx.font = "900 64px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.strokeStyle = "#020617";
            ctx.lineWidth = 9;
            ctx.strokeText(text, w / 2, h / 2);
            ctx.fillStyle = color;
            ctx.fillText(text, w / 2, h / 2);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(hasSub ? 1.15 : 0.75, 0.42, 1);
            return sprite;
        }

        // 专为三大坐标系与天轴打造的【皇家钦天监金石官板大牌】(Master Orbit Plaque · 玄墨鎏金修长官牌，雅致内敛)
        createMasterPlaqueSprite(title, subtitle, accentColor = "#b45309", titleColor = "#ffffff", borderColor = "#c59b4b", badgeWidth = 600) {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = badgeWidth;
            const h = 180;
            canvas.width = w;
            canvas.height = h;

            // 1. 深墨青铜半透明玄石底板 (近直角 3px，沉静高古)
            ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            ctx.fillStyle = "rgba(10, 19, 29, 0.88)";
            ctx.beginPath();
            ctx.roundRect(6, 6, w - 12, h - 12, 3);
            ctx.fill();

            // 2. 鎏金双细线金石框
            ctx.shadowColor = "transparent";
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = 3.0;
            ctx.stroke();

            ctx.strokeStyle = "rgba(197, 155, 75, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(14, 14, w - 28, h - 28);

            // 左侧色彩标引小铜牌
            ctx.fillStyle = accentColor;
            ctx.fillRect(20, 24, 10, h - 48);

            // 3. 主标题 (专属矿物色字身)
            ctx.fillStyle = titleColor;
            ctx.font = "bold 46px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(title, w / 2 + 8, h / 2 - 20);

            // 4. 副标题 (淡泥金米色)
            ctx.font = "bold 26px 'Noto Serif SC', sans-serif";
            ctx.fillStyle = "#e5c17d";
            ctx.fillText(subtitle, w / 2 + 8, h / 2 + 32);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: false
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(1.85, 0.55, 1);
            return sprite;
        }

        // 制作极简微型徽标 (向后兼容通用)
        createCompactBadge(text, color = "#0f172a", isTiny = false, isSpecial = false) {
            return this.createBranchBadge(text, color, !isTiny);
        }

        bindEvents() {
            // 核心尺寸智能适应：动态 FOV 补偿与相机自适应，保证天球在任何窗口尺寸下恒定居中且不被切边！
            this.handleResize = () => {
                const w = this.container.clientWidth || window.innerWidth;
                const h = this.container.clientHeight || (window.innerHeight - 60);
                this.width = Math.max(w, 320);
                this.height = Math.max(h, 240);
                if (this.camera && this.renderer) {
                    const aspect = this.width / this.height;
                    // 当窗口较窄（如分屏/窄屏时），自动拉大 FOV，保证天球在视场正中，绝不切边
                    if (aspect < 1.0) {
                        this.camera.fov = Math.min(46, 28 / aspect);
                    } else if (aspect < 1.35) {
                        this.camera.fov = 28 * (1.25 / aspect);
                    } else {
                        this.camera.fov = 28;
                    }
                    this.camera.aspect = aspect;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setSize(this.width, this.height, true);
                }
            };

            window.addEventListener("resize", this.handleResize);

            if (window.ResizeObserver) {
                const ro = new ResizeObserver(() => {
                    this.handleResize();
                });
                ro.observe(this.container);
            }

            // 防御性重排延迟：50ms, 200ms, 600ms
            setTimeout(() => this.handleResize(), 50);
            setTimeout(() => this.handleResize(), 200);
            setTimeout(() => this.handleResize(), 600);

            // 左侧面板折叠与展开
            const leftPanel = document.getElementById("hud-left-panel");
            const btnCloseLeft = document.getElementById("btn-close-left-panel");
            const btnShowLeft = document.getElementById("btn-show-left-panel");

            // 右侧面板折叠与展开
            const rightPanel = document.getElementById("hud-right-panel");
            const btnCloseRight = document.getElementById("btn-close-right-panel");
            const btnShowRight = document.getElementById("btn-show-right-panel");

            this.collapsePanel = (side, collapse) => {
                if (side === "left") {
                    leftPanel?.classList.toggle("collapsed", collapse);
                    if (btnShowLeft) btnShowLeft.style.display = collapse ? "flex" : "none";
                } else if (side === "right") {
                    rightPanel?.classList.toggle("collapsed", collapse);
                    if (btnShowRight) btnShowRight.style.display = collapse ? "flex" : "none";
                }
            };

            btnCloseLeft?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("left", true);
            });
            btnShowLeft?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("left", false);
            });

            btnCloseRight?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("right", true);
            });
            btnShowRight?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("right", false);
            });

            // 全屏切换按钮
            const btnFs = document.getElementById("btn-fullscreen-toggle");
            if (btnFs) {
                btnFs.addEventListener("click", () => {
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen().catch(err => {
                            console.warn("Fullscreen request error:", err);
                        });
                        btnFs.textContent = "✕ 退出";
                    } else {
                        document.exitFullscreen();
                        btnFs.textContent = "全屏";
                    }
                });
            }

            document.getElementById("btn-floating-fs-exit")?.addEventListener("click", () => {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            });

            // 顶栏动态爆炸解剖按钮
            const btnExplode = document.getElementById("btn-toggle-explode");
            if (btnExplode) {
                btnExplode.addEventListener("click", () => {
                    this.exploded = !this.exploded;
                    btnExplode.classList.toggle("active", this.exploded);
                    btnExplode.textContent = this.exploded ? "⛶ 合一还原" : "⛶ 动态解剖";
                    if (this.exploded) this.autoSpin = false;
                });
            }

            // 顶栏复位按钮
            const resetCamHandler = () => {
                this.flyCameraTo(new THREE.Vector3(20.0, 13.0, 18.0));
                this.controls.target.set(0, 0, 0);
                document.querySelectorAll(".hud-btn").forEach(b => {
                    if (b.id && b.id.startsWith("btn-view-")) b.classList.remove("active");
                });
                document.getElementById("btn-view-default")?.classList.add("active");
            };
            document.getElementById("btn-reset-cam-top")?.addEventListener("click", resetCamHandler);

            // 关闭底部抽屉
            document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
                this.hideDetailCard();
            });

            const hudCard = document.getElementById("hud-detail-card");
            if (hudCard) {
                // 鼠标移入卡片时清除定时器，保证用户静心阅读，不被自动关闭打扰
                hudCard.addEventListener("mouseenter", () => {
                    if (this.detailCardTimer) {
                        clearTimeout(this.detailCardTimer);
                        this.detailCardTimer = null;
                    }
                });
                // 鼠标移出卡片时，重新启动 2.5 秒延迟关闭
                hudCard.addEventListener("mouseleave", () => {
                    if (hudCard.classList.contains("active")) {
                        if (this.detailCardTimer) clearTimeout(this.detailCardTimer);
                        this.detailCardTimer = setTimeout(() => {
                            this.hideDetailCard();
                        }, 2500);
                    }
                });
            }

            // 用户在 3D 场景中开始旋转、缩放或平移视角时，自动关闭卡片并收拢侧边栏，将纯净无遮挡的视野还给用户
            if (this.controls) {
                this.controls.addEventListener("start", () => {
                    this.hideDetailCard();
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                });
            }

            this.container.addEventListener("mousemove", (e) => {
                const rect = this.container.getBoundingClientRect();
                this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                this.checkRaycast();
            });

            this.container.addEventListener("click", () => {
                if (this.hoveredNode) {
                    if (this.hoveredNode.userData.type === "hexagram_cell") {
                        // 命中地盘六十四卦单元格，平贴金边高亮并联动右侧悬浮金石数理检查器
                        this.triggerHexagramHighlight(this.hoveredNode.userData.cell);
                    } else if (this.hoveredNode.userData.type === "solar_term") {
                        this.sliderAutoPlay = false;
                        const btnPlay = document.getElementById("btn-toggle-slider-play");
                        if (btnPlay) {
                            btnPlay.classList.remove("active");
                            btnPlay.textContent = "⏵ 自动公转";
                        }
                        this.updateSolarTermState(this.hoveredNode.userData.termIdx, true);
                        this.showDetailCard(this.hoveredNode.userData);
                    } else {
                        this.showDetailCard(this.hoveredNode.userData);
                    }
                } else {
                    // 点击场景空白处自动关闭检查器、隐退高亮并收起两侧面板
                    this.hideDetailCard();
                    if (this.hexHighlightGroup) this.hexHighlightGroup.visible = false;
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
            });

            // 检查器内部对焦按钮监听
            document.getElementById("btn-focus-current")?.addEventListener("click", () => {
                if (this.currentFocusPos) {
                    this.flyCameraTo(this.currentFocusPos);
                    this.isTopViewActive = false;
                    this.camera.up.set(0, 1, 0);
                }
            });

            // 全屏状态改变监听 (响应Esc退出或系统全屏变化，自适应收拢与重置比例)
            document.addEventListener("fullscreenchange", () => {
                const isFs = !!document.fullscreenElement;
                const btnFs = document.getElementById("btn-fullscreen-toggle");
                if (btnFs) btnFs.textContent = isFs ? "✕ 退出" : "全屏";
                if (isFs) {
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
                setTimeout(() => this.onWindowResize(), 100);
            });

            // 页面加载 3 秒后，自动优雅折叠两侧面板，还给用户开阔纯净的浑天仪全貌
            setTimeout(() => {
                if (!this.userManuallyToggled) {
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
            }, 3000);

            // 5 大预设视角 (饱满近景平远，绝对清晰)
            this.setupViewButton("btn-view-default", new THREE.Vector3(20.0, 13.0, 18.0)); // 浑天等角全貌 (雄视北极中天与周天双环黄金透视)
            this.setupViewButton("btn-view-horizon", new THREE.Vector3(0.01, 1.2, 24.5));  // 测站水准平视
            this.setupViewButton("btn-view-top", new THREE.Vector3(0.0001, 18.5, 0.0001)); // 紫微极轴俯瞰 (正北朝上，透视地平全景，彻底零遮挡)
            this.setupViewButton("btn-view-ecliptic", new THREE.Vector3(26.0, 0.01, 0.0)); // 黄赤交角正视
            this.setupViewButton("btn-view-tianmen", new THREE.Vector3(21.0 * Math.cos(RAD_TIANMEN_DIHU), 5.5, 21.0 * Math.sin(RAD_TIANMEN_DIHU))); // 天门地户通衢

            // 4 大四象天区对焦切换
            const beastFocusMap = {
                "btn-focus-dragon": { pos: new THREE.Vector3(15.0, 5.0, 16.0), name: "东方苍龙七宿 (春生木德)", tag: "东方苍龙", desc: "角、亢、氐、房、心、尾、箕七宿 · 龙起于东方春雷萌动 · 苍龙之角立天门 · 统摄木气生化", meta1: "春分卯位至大暑", meta2: "大辰心宿二火星", meta3: "天赤道主要星野" },
                "btn-focus-turtle": { pos: new THREE.Vector3(-4.0, 16.0, -17.0), name: "北方玄武七宿 (冬藏水德)", tag: "北方玄武", desc: "斗、牛、女、虚、危、室、壁七宿 · 龟蛇盘绕极北冬夜 · 南斗六星延寿算 · 统摄阴凝万物归藏", meta1: "冬至子位至立春", meta2: "天府南斗六星", meta3: "玄水太极所居" },
                "btn-focus-tiger":  { pos: new THREE.Vector3(-18.0, 6.0, 7.0),  name: "西方白虎七宿 (秋敛金德)", tag: "西方白虎", desc: "奎、娄、胃、昴、毕、觜、参七宿 · 西陆中天星芒肃杀 · 参伐三辰坐正赤道 · 统摄秋收白金武库", meta1: "秋分酉位霜天净", meta2: "雨师毕宿旄头昴", meta3: "天之仓廪兵戈" },
                "btn-focus-bird":   { pos: new THREE.Vector3(6.0, -5.0, 19.0),  name: "南方朱雀七宿 (夏长火德)", tag: "南方朱雀", desc: "井、鬼、柳、星、张、翼、轸七宿 · 丹鸟展翼中天大明 · 井宿周天最广达三十三度 · 统摄离火夏长盛德", meta1: "夏至午位大明中", meta2: "天门玉井积尸鬼", meta3: "盛德大业之象" }
            };

            for (const btnId in beastFocusMap) {
                const btn = document.getElementById(btnId);
                if (btn) {
                    btn.addEventListener("click", () => {
                        const item = beastFocusMap[btnId];
                        this.flyCameraTo(item.pos);
                        this.isTopViewActive = false;
                        this.camera.up.set(0, 1, 0);
                        this.showDetailCard({ 
                            type: "beast", 
                            name: item.name, 
                            tag: item.tag, 
                            desc: item.desc,
                            meta1: item.meta1,
                            meta2: item.meta2,
                            meta3: item.meta3
                        });
                        // 视角对焦后，面板自动收回去
                        setTimeout(() => this.collapsePanel("left", true), 500);
                    });
                }
            }

            // 易经数理地盘模式切换
            const btnHex64 = document.getElementById("btn-ground-hex64");
            const btnLuoshu81 = document.getElementById("btn-ground-luoshu81");
            const btnTaiyi = document.getElementById("btn-ground-taiyi");
            if (btnHex64) btnHex64.addEventListener("click", () => this.setGroundMode("hex64"));
            if (btnLuoshu81) btnLuoshu81.addEventListener("click", () => this.setGroundMode("luoshu81"));
            if (btnTaiyi) btnTaiyi.addEventListener("click", () => this.setGroundMode("taiyi"));

            const btnSpin = document.getElementById("btn-toggle-spin");
            if (btnSpin) {
                btnSpin.addEventListener("click", () => {
                    this.autoSpin = !this.autoSpin;
                    btnSpin.classList.toggle("active", this.autoSpin);
                    btnSpin.textContent = `天球巡航: ${this.autoSpin ? "开启" : "暂停"}`;
                });
            }

            const btnOrbit = document.getElementById("btn-toggle-orbit");
            if (btnOrbit) {
                btnOrbit.addEventListener("click", () => {
                    this.orbitMotion = !this.orbitMotion;
                    btnOrbit.classList.toggle("active", this.orbitMotion);
                    btnOrbit.textContent = `日月流转: ${this.orbitMotion ? "开启" : "暂停"}`;
                });
            }

            const btnSpeed = document.getElementById("btn-speed-toggle");
            if (btnSpeed) {
                btnSpeed.addEventListener("click", () => {
                    if (this.speedMultiplier === 1.0) this.speedMultiplier = 2.0;
                    else if (this.speedMultiplier === 2.0) this.speedMultiplier = 4.0;
                    else if (this.speedMultiplier === 4.0) this.speedMultiplier = 0.5;
                    else this.speedMultiplier = 1.0;
                    btnSpeed.textContent = `速度: ${this.speedMultiplier}x`;
                });
            }

            const btnReset = document.getElementById("btn-reset-cam");
            if (btnReset) {
                btnReset.addEventListener("click", () => {
                    this.flyCameraTo(new THREE.Vector3(25.0, 15.0, 29.0));
                });
            }

            // 右侧图层开关
            const toggles = document.querySelectorAll(".hud-toggle-item");
            toggles.forEach(item => {
                item.addEventListener("click", () => {
                    const layer = item.getAttribute("data-layer");
                    if (this.layers[layer] !== undefined) {
                        this.layers[layer] = !this.layers[layer];
                        item.classList.toggle("checked", this.layers[layer]);
                        if (this.layerGroups[layer]) {
                            this.layerGroups[layer].visible = this.layers[layer];
                        }
                    }
                });
            });

            this.bindTopCapsules();
            this.bindTimelineAndDashboardEvents();
        }

        setupViewButton(id, targetPos) {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener("click", () => {
                document.querySelectorAll(".hud-btn").forEach(b => {
                    if (b.id && b.id.startsWith("btn-view-")) b.classList.remove("active");
                });
                btn.classList.add("active");

                if (id === "btn-view-top") {
                    this.isTopViewActive = true;
                    // 极轴俯瞰：正北朝上，智能自动隐藏中心紫微星、天轴、通衢粗轴、立体十字轴、地心球与北斗七星
                    this.camera.up.set(0, 0, -1); // 极轴俯瞰：严格上南(午)下北(子)、左东(卯)右西(酉)，文字100%端正立起
                    this.autoSpin = false;
                    const btnSpin = document.getElementById("btn-toggle-spin");
                    if (btnSpin) {
                        btnSpin.classList.remove("active");
                        btnSpin.textContent = "天球巡航: 暂停";
                    }
                    if (this.polarHubGroup) this.polarHubGroup.visible = false;
                    if (this.earthCoreGroup) this.earthCoreGroup.visible = false;
                    if (this.layerGroups.dipper) this.layerGroups.dipper.visible = false;
                    if (this.layerGroups.corridor) this.layerGroups.corridor.visible = false;
                    if (this.layerGroups.axesCross) this.layerGroups.axesCross.visible = false;
                    if (this.layerGroups.masterPlaques) this.layerGroups.masterPlaques.visible = false;
                    document.querySelector('.hud-toggle-item[data-layer="dipper"]')?.classList.remove("checked");
                } else {
                    this.isTopViewActive = false;
                    this.camera.up.set(0, 1, 0);
                    if (this.polarHubGroup) this.polarHubGroup.visible = this.layers.sphere;
                    if (this.earthCoreGroup) this.earthCoreGroup.visible = this.layers.sphere;
                    if (this.layerGroups.dipper) {
                        this.layerGroups.dipper.visible = this.layers.dipper;
                        if (this.layers.dipper) {
                            document.querySelector('.hud-toggle-item[data-layer="dipper"]')?.classList.add("checked");
                        }
                    }
                    if (this.layerGroups.corridor) this.layerGroups.corridor.visible = this.layers.corridor;
                    if (this.layerGroups.axesCross) this.layerGroups.axesCross.visible = this.layers.axesCross;
                    if (this.layerGroups.masterPlaques) this.layerGroups.masterPlaques.visible = this.layers.masterPlaques;
                }

                this.flyCameraTo(targetPos);
                if (id !== "btn-view-top") { this.isTopViewActive = false; this.camera.up.set(0, 1, 0); }
                // 视角切换后，面板自动收回去，将全貌展现给用户
                setTimeout(() => this.collapsePanel("left", true), 500);
            });
        }

        bindTopCapsules() {
            const map = {
                "cap-equator": { 
                    type: "orbit", 
                    name: "天赤道圈 (Celestial Equator)", 
                    desc: "倾角 54° · 垂直于南北天轴 · 专属子午卯酉四正十字 · 代表天 · 太阳周日昼夜律",
                    camPos: new THREE.Vector3(20.0, 13.0, 18.0)
                },
                "cap-ecliptic": { 
                    type: "orbit", 
                    name: "黄道圈 (Ecliptic)", 
                    desc: "相对天赤道交角 23.44° · 专属辰戌丑未四季墓土十字 · 代表地 · 统摄四季二十四节气与圭表测影",
                    camPos: new THREE.Vector3(26.0, 0.01, 0.0)
                },
                "cap-lunar": { 
                    type: "orbit", 
                    name: "测站水准地平圈 (太乙九宫)", 
                    desc: "《易经数理秘笈》核心：水准地平面向外扩展与天球相交大圈 · 太乙神数九宫立极 · 专属寅申巳亥四维",
                    camPos: new THREE.Vector3(0.01, 1.2, 24.5)
                },
                "cap-tianmen": { 
                    type: "orbit", 
                    name: "天门(亥)-地户(巳)通衢大轴", 
                    desc: "西北乾宫天门与东南巽宫地户 · 对穿地心太极的三维生化通道",
                    camPos: new THREE.Vector3(21.0 * Math.cos(RAD_TIANMEN_DIHU), 5.5, 21.0 * Math.sin(RAD_TIANMEN_DIHU))
                },
                "cap-axis": { 
                    type: "orbit", 
                    name: "正北天轴贯穿与紫微极星", 
                    desc: "天道旋转中枢 · 垂直天赤道面 · 北天极紫微星常居其所 · 北斗七星绕极而转 · 统摄周天入宿度辐射网",
                    camPos: new THREE.Vector3(0.01, 28.0, 0.01)
                }
            };

            for (const id in map) {
                const el = document.getElementById(id);
                if (el) {
                    el.addEventListener("click", () => {
                        const data = map[id];
                        this.showDetailCard(data);
                        if (data.camPos) {
                            this.flyCameraTo(data.camPos);
                            this.isTopViewActive = false;
                            this.camera.up.set(0, 1, 0);
                        }
                    });
                }
            }
        }

        flyCameraTo(targetPos) {
            this.targetCamPos = targetPos.clone();
        }

        checkRaycast() {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.interactiveObjects, true);

            if (intersects.length > 0) {
                const hit = intersects[0];
                let obj = hit.object;

                // 若命中地盘且当前处于 hex64 模式，使用纯数学空间几何绝对逆解快速精准拾取 64 卦
                if (obj === this.groundDisk && hit.point && this.groundMode === "hex64") {
                    const cell = this.getHexagramByHitPoint(hit.point);
                    if (cell) {
                        this.hoveredCell = cell;
                        this.hoveredNode = { userData: { type: "hexagram_cell", cell } };
                        document.body.style.cursor = "pointer";
                        return;
                    }
                }

                while (obj && !obj.userData.type && obj.parent) {
                    obj = obj.parent;
                }

                if (obj && obj.userData.type) {
                    this.hoveredNode = obj;
                    document.body.style.cursor = "pointer";
                    return;
                }
            }

            this.hoveredCell = null;
            this.hoveredNode = null;
            document.body.style.cursor = "default";
        }

        hideDetailCard() {
            const titleEl = document.getElementById("readout-title");
            const detailEl = document.getElementById("readout-detail");
            if (titleEl && detailEl) {
                titleEl.textContent = "华夏浑天仪三辰基准";
                detailEl.textContent = "天赤道与地平交泰立极 · 黄赤交角 23.44° · 点击地盘卦象或天球星宿即时读取数理常数";
            }
        }

        showDetailCard(data) {
            const titleEl = document.getElementById("readout-title");
            const detailEl = document.getElementById("readout-detail");
            if (!titleEl || !detailEl) return;

            if (data.type === "hexagram") {
                const cell = data.cell;
                const m = data.meta || HEX_DATABASE[cell.num] || {
                    name: cell.name,
                    symbol: "䷀",
                    fullName: cell.name + "卦",
                    up: "天道",
                    down: "地道",
                    desc: "周易六十四卦象数节点。",
                    branch: "子",
                    deg: "90°",
                    sysLabel: "天赤道圈 (四正天道)"
                };
                const sideNameMap = { north: "正北", south: "正南", east: "正东", west: "正西" };
                const sideStr = sideNameMap[cell.side] || "四正";
                titleEl.textContent = `【第${cell.num}卦 · ${m.fullName}】${m.symbol}`;
                detailEl.textContent = `上卦【${m.up}】下卦【${m.down}】 | 位于第${cell.layer}层同心回廊 · ${m.branch}位 (${sideStr}) | 方位角: ${m.deg || (cell.num * 5.625).toFixed(1) + "°"} | 气数要旨: ${m.desc}`;

                this.currentFocusPos = new THREE.Vector3(cell.worldCenterX * 0.8, 12.0, cell.worldCenterZ * 0.8 + 2.0);
            } else if (data.type === "branch") {
                const b = data.branch;
                const sysMap = { equator: "天赤道四正", ecliptic: "黄道四季土", lunar: "白道四维(地平)" };
                titleEl.textContent = `【十二地支 · ${b.name}位】`;
                detailEl.textContent = `坐标归属: ${sysMap[b.sys]} | 周天方位: ${b.angle}° | 律吕卦气: ${b.desc}`;
                this.currentFocusPos = null;
            } else if (data.type === "mansion") {
                const m = data.mansion;
                titleEl.textContent = `【二十八宿 · ${m.name}宿】`;
                detailEl.textContent = `象限: ${m.beast} | 距星: ${m.star} | 赤经: ${m.ra.toFixed(1)}° | 入宿度: ${m.span} | 分野: ${m.fenye} · 十二星次: ${m.ci}`;
                this.currentFocusPos = null;
            } else {
                titleEl.textContent = `【${data.name || "坐标系统"}】`;
                detailEl.textContent = data.desc || "华夏浑天立体天球仪参数基准";
                this.currentFocusPos = null;
            }
        }

        // 专为二十八宿打造的纯字雅致星标 (高清放大 2.3 倍！256px 高清 Retina 字体、纯白字身+深色工笔双重描边，即使在远视距下也极度醒目)
        // 专为二十八宿打造的宋刻金石地支分野题签 (如“角宿 · 辰位”、“心宿 · 卯位”)
        // 专为二十八宿打造的宋刻金石地支分野题签 (如“角宿 · 辰位”、“心宿 · 卯位”)
        // 专为二十八宿打造的【大号极清金石大字题签】(512x200 Retina画布，大号宿名+地支方印，打眼立见)
        // 专为二十八宿打造的【高反差金石题签】(宋刻大楷宿名 + 朱砂地支方印，高雅端庄)
        createMansionTextSprite(mansionName, branchName, color = "#ffffff") {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = 360;
            const h = 140;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            // 墨玉厚实底衬
            ctx.fillStyle = "rgba(7, 25, 34, 0.92)";
            ctx.beginPath();
            ctx.roundRect(10, 10, w - 20, h - 20, 12);
            ctx.fill();

            // 双层外框 (矿物色外框 + 内部金线)
            ctx.strokeStyle = color;
            ctx.lineWidth = 3.2;
            ctx.stroke();

            ctx.strokeStyle = "rgba(245, 158, 11, 0.60)";
            ctx.lineWidth = 1.2;
            ctx.strokeRect(18, 18, w - 36, h - 36);

            // 左侧：特大号宿名 (如“角宿”、“心宿”，72px 宋刻大字)
            ctx.font = "900 72px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.strokeStyle = "#020617";
            ctx.lineWidth = 8;
            const displayName = mansionName.endsWith("宿") ? mansionName : (mansionName + "宿");
            ctx.strokeText(displayName, w * 0.40, h / 2);
            ctx.fillStyle = "#ffffff";
            ctx.fillText(displayName, w * 0.40, h / 2);

            // 右侧：朱砂小印 (如“辰位”、“卯位”)
            const sealX = w * 0.80;
            const sealY = h / 2;
            const sealW = 86;
            const sealH = 56;

            ctx.fillStyle = "rgba(185, 28, 28, 0.90)";
            ctx.beginPath();
            ctx.roundRect(sealX - sealW/2, sealY - sealH/2, sealW, sealH, 6);
            ctx.fill();
            ctx.strokeStyle = "rgba(245, 158, 11, 0.85)";
            ctx.lineWidth = 1.4;
            ctx.stroke();

            ctx.font = "bold 26px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#ffffff";
            ctx.fillText(branchName, sealX, sealY);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(0.92, 0.36, 1);
            return sprite;
        }

        // 专为十二地支关键枢纽打造的【纯净透空金石铭文】(无碍眼底板 · 纯字如浮雕金文，彻底告别白色方块)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        // 专为十二地支关键枢纽打造的【完整高清晰金石铭文】(字迹大、无截断、墨玉底衬、高对比度)
        createBranchBadge(text, color = "#0f172a", hasSub = false) {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = hasSub ? 420 : 260;
            const h = 150;
            canvas.width = w;
            canvas.height = h;

            ctx.clearRect(0, 0, w, h);

            // 墨玉微透明底衬
            ctx.fillStyle = "rgba(7, 25, 34, 0.92)";
            ctx.beginPath();
            ctx.roundRect(12, 10, w - 24, h - 20, 12);
            ctx.fill();

            // 双层外框 (四正朱砂红/四季赤金/四维冰蓝)
            ctx.strokeStyle = color;
            ctx.lineWidth = 3.6;
            ctx.stroke();

            ctx.strokeStyle = "rgba(245, 158, 11, 0.65)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(20, 18, w - 40, h - 36);

            // 宋刻大字
            ctx.font = "900 64px 'Noto Serif SC', 'KaiTi', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.strokeStyle = "#020617";
            ctx.lineWidth = 9;
            ctx.strokeText(text, w / 2, h / 2);
            ctx.fillStyle = color;
            ctx.fillText(text, w / 2, h / 2);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: true
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(hasSub ? 1.15 : 0.75, 0.42, 1);
            return sprite;
        }

        // 专为三大坐标系与天轴打造的【皇家钦天监金石官板大牌】(Master Orbit Plaque · 玄墨鎏金修长官牌，雅致内敛)
        createMasterPlaqueSprite(title, subtitle, accentColor = "#b45309", titleColor = "#ffffff", borderColor = "#c59b4b", badgeWidth = 600) {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const w = badgeWidth;
            const h = 180;
            canvas.width = w;
            canvas.height = h;

            // 1. 深墨青铜半透明玄石底板 (近直角 3px，沉静高古)
            ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            ctx.fillStyle = "rgba(10, 19, 29, 0.88)";
            ctx.beginPath();
            ctx.roundRect(6, 6, w - 12, h - 12, 3);
            ctx.fill();

            // 2. 鎏金双细线金石框
            ctx.shadowColor = "transparent";
            ctx.strokeStyle = borderColor;
            ctx.lineWidth = 3.0;
            ctx.stroke();

            ctx.strokeStyle = "rgba(197, 155, 75, 0.35)";
            ctx.lineWidth = 1.5;
            ctx.strokeRect(14, 14, w - 28, h - 28);

            // 左侧色彩标引小铜牌
            ctx.fillStyle = accentColor;
            ctx.fillRect(20, 24, 10, h - 48);

            // 3. 主标题 (专属矿物色字身)
            ctx.fillStyle = titleColor;
            ctx.font = "bold 46px 'Noto Serif SC', serif";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(title, w / 2 + 8, h / 2 - 20);

            // 4. 副标题 (淡泥金米色)
            ctx.font = "bold 26px 'Noto Serif SC', sans-serif";
            ctx.fillStyle = "#e5c17d";
            ctx.fillText(subtitle, w / 2 + 8, h / 2 + 32);

            const texture = new THREE.CanvasTexture(canvas);
            texture.generateMipmaps = true;
            const spriteMat = new THREE.SpriteMaterial({
                map: texture,
                transparent: true,
                depthTest: false
            });
            const sprite = new THREE.Sprite(spriteMat);
            sprite.scale.set(1.85, 0.55, 1);
            return sprite;
        }

        // 制作极简微型徽标 (向后兼容通用)
        createCompactBadge(text, color = "#0f172a", isTiny = false, isSpecial = false) {
            return this.createBranchBadge(text, color, !isTiny);
        }

        bindEvents() {
            // 核心尺寸智能适应：动态 FOV 补偿与相机自适应，保证天球在任何窗口尺寸下恒定居中且不被切边！
            this.handleResize = () => {
                const w = this.container.clientWidth || window.innerWidth;
                const h = this.container.clientHeight || (window.innerHeight - 60);
                this.width = Math.max(w, 320);
                this.height = Math.max(h, 240);
                if (this.camera && this.renderer) {
                    const aspect = this.width / this.height;
                    // 当窗口较窄（如分屏/窄屏时），自动拉大 FOV，保证天球在视场正中，绝不切边
                    if (aspect < 1.0) {
                        this.camera.fov = Math.min(46, 28 / aspect);
                    } else if (aspect < 1.35) {
                        this.camera.fov = 28 * (1.25 / aspect);
                    } else {
                        this.camera.fov = 28;
                    }
                    this.camera.aspect = aspect;
                    this.camera.updateProjectionMatrix();
                    this.renderer.setSize(this.width, this.height, true);
                }
            };

            window.addEventListener("resize", this.handleResize);

            if (window.ResizeObserver) {
                const ro = new ResizeObserver(() => {
                    this.handleResize();
                });
                ro.observe(this.container);
            }

            // 防御性重排延迟：50ms, 200ms, 600ms
            setTimeout(() => this.handleResize(), 50);
            setTimeout(() => this.handleResize(), 200);
            setTimeout(() => this.handleResize(), 600);

            // 左侧面板折叠与展开
            const leftPanel = document.getElementById("hud-left-panel");
            const btnCloseLeft = document.getElementById("btn-close-left-panel");
            const btnShowLeft = document.getElementById("btn-show-left-panel");

            // 右侧面板折叠与展开
            const rightPanel = document.getElementById("hud-right-panel");
            const btnCloseRight = document.getElementById("btn-close-right-panel");
            const btnShowRight = document.getElementById("btn-show-right-panel");

            this.collapsePanel = (side, collapse) => {
                if (side === "left") {
                    leftPanel?.classList.toggle("collapsed", collapse);
                    if (btnShowLeft) btnShowLeft.style.display = collapse ? "flex" : "none";
                } else if (side === "right") {
                    rightPanel?.classList.toggle("collapsed", collapse);
                    if (btnShowRight) btnShowRight.style.display = collapse ? "flex" : "none";
                }
            };

            btnCloseLeft?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("left", true);
            });
            btnShowLeft?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("left", false);
            });

            btnCloseRight?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("right", true);
            });
            btnShowRight?.addEventListener("click", () => {
                this.userManuallyToggled = true;
                this.collapsePanel("right", false);
            });

            // 全屏切换按钮
            const btnFs = document.getElementById("btn-fullscreen-toggle");
            if (btnFs) {
                btnFs.addEventListener("click", () => {
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen().catch(err => {
                            console.warn("Fullscreen request error:", err);
                        });
                        btnFs.textContent = "✕ 退出";
                    } else {
                        document.exitFullscreen();
                        btnFs.textContent = "全屏";
                    }
                });
            }

            document.getElementById("btn-floating-fs-exit")?.addEventListener("click", () => {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            });

            // 顶栏动态爆炸解剖按钮
            const btnExplode = document.getElementById("btn-toggle-explode");
            if (btnExplode) {
                btnExplode.addEventListener("click", () => {
                    this.exploded = !this.exploded;
                    btnExplode.classList.toggle("active", this.exploded);
                    btnExplode.textContent = this.exploded ? "⛶ 合一还原" : "⛶ 动态解剖";
                    if (this.exploded) this.autoSpin = false;
                });
            }

            // 顶栏复位按钮
            const resetCamHandler = () => {
                this.flyCameraTo(new THREE.Vector3(20.0, 13.0, 18.0));
                this.controls.target.set(0, 0, 0);
                document.querySelectorAll(".hud-btn").forEach(b => {
                    if (b.id && b.id.startsWith("btn-view-")) b.classList.remove("active");
                });
                document.getElementById("btn-view-default")?.classList.add("active");
            };
            document.getElementById("btn-reset-cam-top")?.addEventListener("click", resetCamHandler);

            // 关闭底部抽屉
            document.getElementById("btn-close-inspector")?.addEventListener("click", () => {
                this.hideDetailCard();
            });

            const hudCard = document.getElementById("hud-detail-card");
            if (hudCard) {
                // 鼠标移入卡片时清除定时器，保证用户静心阅读，不被自动关闭打扰
                hudCard.addEventListener("mouseenter", () => {
                    if (this.detailCardTimer) {
                        clearTimeout(this.detailCardTimer);
                        this.detailCardTimer = null;
                    }
                });
                // 鼠标移出卡片时，重新启动 2.5 秒延迟关闭
                hudCard.addEventListener("mouseleave", () => {
                    if (hudCard.classList.contains("active")) {
                        if (this.detailCardTimer) clearTimeout(this.detailCardTimer);
                        this.detailCardTimer = setTimeout(() => {
                            this.hideDetailCard();
                        }, 2500);
                    }
                });
            }

            // 用户在 3D 场景中开始旋转、缩放或平移视角时，自动关闭卡片并收拢侧边栏，将纯净无遮挡的视野还给用户
            if (this.controls) {
                this.controls.addEventListener("start", () => {
                    this.hideDetailCard();
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                });
            }

            this.container.addEventListener("mousemove", (e) => {
                const rect = this.container.getBoundingClientRect();
                this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                this.checkRaycast();
            });

            this.container.addEventListener("click", () => {
                if (this.hoveredNode) {
                    if (this.hoveredNode.userData.type === "hexagram_cell") {
                        // 命中地盘六十四卦单元格，平贴金边高亮并联动右侧悬浮金石数理检查器
                        this.triggerHexagramHighlight(this.hoveredNode.userData.cell);
                    } else if (this.hoveredNode.userData.type === "solar_term") {
                        this.sliderAutoPlay = false;
                        const btnPlay = document.getElementById("btn-toggle-slider-play");
                        if (btnPlay) {
                            btnPlay.classList.remove("active");
                            btnPlay.textContent = "⏵ 自动公转";
                        }
                        this.updateSolarTermState(this.hoveredNode.userData.termIdx, true);
                        this.showDetailCard(this.hoveredNode.userData);
                    } else {
                        this.showDetailCard(this.hoveredNode.userData);
                    }
                } else {
                    // 点击场景空白处自动关闭检查器、隐退高亮并收起两侧面板
                    this.hideDetailCard();
                    if (this.hexHighlightGroup) this.hexHighlightGroup.visible = false;
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
            });

            // 检查器内部对焦按钮监听
            document.getElementById("btn-focus-current")?.addEventListener("click", () => {
                if (this.currentFocusPos) {
                    this.flyCameraTo(this.currentFocusPos);
                    this.isTopViewActive = false;
                    this.camera.up.set(0, 1, 0);
                }
            });

            // 全屏状态改变监听 (响应Esc退出或系统全屏变化，自适应收拢与重置比例)
            document.addEventListener("fullscreenchange", () => {
                const isFs = !!document.fullscreenElement;
                const btnFs = document.getElementById("btn-fullscreen-toggle");
                if (btnFs) btnFs.textContent = isFs ? "✕ 退出" : "全屏";
                if (isFs) {
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
                setTimeout(() => this.onWindowResize(), 100);
            });

            // 页面加载 3 秒后，自动优雅折叠两侧面板，还给用户开阔纯净的浑天仪全貌
            setTimeout(() => {
                if (!this.userManuallyToggled) {
                    this.collapsePanel("left", true);
                    this.collapsePanel("right", true);
                }
            }, 3000);

            // 5 大预设视角 (饱满近景平远，绝对清晰)
            this.setupViewButton("btn-view-default", new THREE.Vector3(20.0, 13.0, 18.0)); // 浑天等角全貌 (雄视北极中天与周天双环黄金透视)
            this.setupViewButton("btn-view-horizon", new THREE.Vector3(0.01, 1.2, 24.5));  // 测站水准平视
            this.setupViewButton("btn-view-top", new THREE.Vector3(0.0001, 18.5, 0.0001)); // 紫微极轴俯瞰 (正北朝上，透视地平全景，彻底零遮挡)
            this.setupViewButton("btn-view-ecliptic", new THREE.Vector3(26.0, 0.01, 0.0)); // 黄赤交角正视
            this.setupViewButton("btn-view-tianmen", new THREE.Vector3(21.0 * Math.cos(RAD_TIANMEN_DIHU), 5.5, 21.0 * Math.sin(RAD_TIANMEN_DIHU))); // 天门地户通衢

            // 4 大四象天区对焦切换
            const beastFocusMap = {
                "btn-focus-dragon": { pos: new THREE.Vector3(15.0, 5.0, 16.0), name: "东方苍龙七宿 (春生木德)", tag: "东方苍龙", desc: "角、亢、氐、房、心、尾、箕七宿 · 龙起于东方春雷萌动 · 苍龙之角立天门 · 统摄木气生化", meta1: "春分卯位至大暑", meta2: "大辰心宿二火星", meta3: "天赤道主要星野" },
                "btn-focus-turtle": { pos: new THREE.Vector3(-4.0, 16.0, -17.0), name: "北方玄武七宿 (冬藏水德)", tag: "北方玄武", desc: "斗、牛、女、虚、危、室、壁七宿 · 龟蛇盘绕极北冬夜 · 南斗六星延寿算 · 统摄阴凝万物归藏", meta1: "冬至子位至立春", meta2: "天府南斗六星", meta3: "玄水太极所居" },
                "btn-focus-tiger":  { pos: new THREE.Vector3(-18.0, 6.0, 7.0),  name: "西方白虎七宿 (秋敛金德)", tag: "西方白虎", desc: "奎、娄、胃、昴、毕、觜、参七宿 · 西陆中天星芒肃杀 · 参伐三辰坐正赤道 · 统摄秋收白金武库", meta1: "秋分酉位霜天净", meta2: "雨师毕宿旄头昴", meta3: "天之仓廪兵戈" },
                "btn-focus-bird":   { pos: new THREE.Vector3(6.0, -5.0, 19.0),  name: "南方朱雀七宿 (夏长火德)", tag: "南方朱雀", desc: "井、鬼、柳、星、张、翼、轸七宿 · 丹鸟展翼中天大明 · 井宿周天最广达三十三度 · 统摄离火夏长盛德", meta1: "夏至午位大明中", meta2: "天门玉井积尸鬼", meta3: "盛德大业之象" }
            };

            for (const btnId in beastFocusMap) {
                const btn = document.getElementById(btnId);
                if (btn) {
                    btn.addEventListener("click", () => {
                        const item = beastFocusMap[btnId];
                        this.flyCameraTo(item.pos);
                        this.isTopViewActive = false;
                        this.camera.up.set(0, 1, 0);
                        this.showDetailCard({ 
                            type: "beast", 
                            name: item.name, 
                            tag: item.tag, 
                            desc: item.desc,
                            meta1: item.meta1,
                            meta2: item.meta2,
                            meta3: item.meta3
                        });
                        // 视角对焦后，面板自动收回去
                        setTimeout(() => this.collapsePanel("left", true), 500);
                    });
                }
            }

            // 易经数理地盘模式切换
            const btnHex64 = document.getElementById("btn-ground-hex64");
            const btnLuoshu81 = document.getElementById("btn-ground-luoshu81");
            const btnTaiyi = document.getElementById("btn-ground-taiyi");
            if (btnHex64) btnHex64.addEventListener("click", () => this.setGroundMode("hex64"));
            if (btnLuoshu81) btnLuoshu81.addEventListener("click", () => this.setGroundMode("luoshu81"));
            if (btnTaiyi) btnTaiyi.addEventListener("click", () => this.setGroundMode("taiyi"));

            const btnSpin = document.getElementById("btn-toggle-spin");
            if (btnSpin) {
                btnSpin.addEventListener("click", () => {
                    this.autoSpin = !this.autoSpin;
                    btnSpin.classList.toggle("active", this.autoSpin);
                    btnSpin.textContent = `天球巡航: ${this.autoSpin ? "开启" : "暂停"}`;
                });
            }

            const btnOrbit = document.getElementById("btn-toggle-orbit");
            if (btnOrbit) {
                btnOrbit.addEventListener("click", () => {
                    this.orbitMotion = !this.orbitMotion;
                    btnOrbit.classList.toggle("active", this.orbitMotion);
                    btnOrbit.textContent = `日月流转: ${this.orbitMotion ? "开启" : "暂停"}`;
                });
            }

            const btnSpeed = document.getElementById("btn-speed-toggle");
            if (btnSpeed) {
                btnSpeed.addEventListener("click", () => {
                    if (this.speedMultiplier === 1.0) this.speedMultiplier = 2.0;
                    else if (this.speedMultiplier === 2.0) this.speedMultiplier = 4.0;
                    else if (this.speedMultiplier === 4.0) this.speedMultiplier = 0.5;
                    else this.speedMultiplier = 1.0;
                    btnSpeed.textContent = `速度: ${this.speedMultiplier}x`;
                });
            }

            const btnReset = document.getElementById("btn-reset-cam");
            if (btnReset) {
                btnReset.addEventListener("click", () => {
                    this.flyCameraTo(new THREE.Vector3(25.0, 15.0, 29.0));
                });
            }

            // 右侧图层开关
            const toggles = document.querySelectorAll(".hud-toggle-item");
            toggles.forEach(item => {
                item.addEventListener("click", () => {
                    const layer = item.getAttribute("data-layer");
                    if (this.layers[layer] !== undefined) {
                        this.layers[layer] = !this.layers[layer];
                        item.classList.toggle("checked", this.layers[layer]);
                        if (this.layerGroups[layer]) {
                            this.layerGroups[layer].visible = this.layers[layer];
                        }
                    }
                });
            });

            this.bindTopCapsules();
            this.bindTimelineAndDashboardEvents();
        }

        setupViewButton(id, targetPos) {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener("click", () => {
                document.querySelectorAll(".hud-btn").forEach(b => {
                    if (b.id && b.id.startsWith("btn-view-")) b.classList.remove("active");
                });
                btn.classList.add("active");

                if (id === "btn-view-top") {
                    this.isTopViewActive = true;
                    // 极轴俯瞰：正北朝上，智能自动隐藏中心紫微星、天轴、通衢粗轴、立体十字轴、地心球与北斗七星
                    this.camera.up.set(0, 0, -1); // 极轴俯瞰：严格上南(午)下北(子)、左东(卯)右西(酉)，文字100%端正立起
                    this.autoSpin = false;
                    const btnSpin = document.getElementById("btn-toggle-spin");
                    if (btnSpin) {
                        btnSpin.classList.remove("active");
                        btnSpin.textContent = "天球巡航: 暂停";
                    }
                    if (this.polarHubGroup) this.polarHubGroup.visible = false;
                    if (this.earthCoreGroup) this.earthCoreGroup.visible = false;
                    if (this.layerGroups.dipper) this.layerGroups.dipper.visible = false;
                    if (this.layerGroups.corridor) this.layerGroups.corridor.visible = false;
                    if (this.layerGroups.axesCross) this.layerGroups.axesCross.visible = false;
                    if (this.layerGroups.masterPlaques) this.layerGroups.masterPlaques.visible = false;
                    document.querySelector('.hud-toggle-item[data-layer="dipper"]')?.classList.remove("checked");
                } else {
                    this.isTopViewActive = false;
                    this.camera.up.set(0, 1, 0);
                    if (this.polarHubGroup) this.polarHubGroup.visible = this.layers.sphere;
                    if (this.earthCoreGroup) this.earthCoreGroup.visible = this.layers.sphere;
                    if (this.layerGroups.dipper) {
                        this.layerGroups.dipper.visible = this.layers.dipper;
                        if (this.layers.dipper) {
                            document.querySelector('.hud-toggle-item[data-layer="dipper"]')?.classList.add("checked");
                        }
                    }
                    if (this.layerGroups.corridor) this.layerGroups.corridor.visible = this.layers.corridor;
                    if (this.layerGroups.axesCross) this.layerGroups.axesCross.visible = this.layers.axesCross;
                    if (this.layerGroups.masterPlaques) this.layerGroups.masterPlaques.visible = this.layers.masterPlaques;
                }

                this.flyCameraTo(targetPos);
                if (id !== "btn-view-top") { this.isTopViewActive = false; this.camera.up.set(0, 1, 0); }
                // 视角切换后，面板自动收回去，将全貌展现给用户
                setTimeout(() => this.collapsePanel("left", true), 500);
            });
        }

        bindTopCapsules() {
            const map = {
                "cap-equator": { 
                    type: "orbit", 
                    name: "天赤道圈 (Celestial Equator)", 
                    desc: "倾角 54° · 垂直于南北天轴 · 专属子午卯酉四正十字 · 代表天 · 太阳周日昼夜律",
                    camPos: new THREE.Vector3(20.0, 13.0, 18.0)
                },
                "cap-ecliptic": { 
                    type: "orbit", 
                    name: "黄道圈 (Ecliptic)", 
                    desc: "相对天赤道交角 23.44° · 专属辰戌丑未四季墓土十字 · 代表地 · 统摄四季二十四节气与圭表测影",
                    camPos: new THREE.Vector3(26.0, 0.01, 0.0)
                },
                "cap-lunar": { 
                    type: "orbit", 
                    name: "测站水准地平圈 (太乙九宫)", 
                    desc: "《易经数理秘笈》核心：水准地平面向外扩展与天球相交大圈 · 太乙神数九宫立极 · 专属寅申巳亥四维",
                    camPos: new THREE.Vector3(0.01, 1.2, 24.5)
                },
                "cap-tianmen": { 
                    type: "orbit", 
                    name: "天门(亥)-地户(巳)通衢大轴", 
                    desc: "西北乾宫天门与东南巽宫地户 · 对穿地心太极的三维生化通道",
                    camPos: new THREE.Vector3(21.0 * Math.cos(RAD_TIANMEN_DIHU), 5.5, 21.0 * Math.sin(RAD_TIANMEN_DIHU))
                },
                "cap-axis": { 
                    type: "orbit", 
                    name: "正北天轴贯穿与紫微极星", 
                    desc: "天道旋转中枢 · 垂直天赤道面 · 北天极紫微星常居其所 · 北斗七星绕极而转 · 统摄周天入宿度辐射网",
                    camPos: new THREE.Vector3(0.01, 28.0, 0.01)
                }
            };

            for (const id in map) {
                const el = document.getElementById(id);
                if (el) {
                    el.addEventListener("click", () => {
                        const data = map[id];
                        this.showDetailCard(data);
                        if (data.camPos) {
                            this.flyCameraTo(data.camPos);
                            this.isTopViewActive = false;
                            this.camera.up.set(0, 1, 0);
                        }
                    });
                }
            }
        }

        flyCameraTo(targetPos) {
            this.targetCamPos = targetPos.clone();
        }

        checkRaycast() {
            this.raycaster.setFromCamera(this.mouse, this.camera);
            const intersects = this.raycaster.intersectObjects(this.interactiveObjects, true);

            if (intersects.length > 0) {
                const hit = intersects[0];
                let obj = hit.object;

                // 若命中地盘且当前处于 hex64 模式，使用纯数学空间几何绝对逆解快速精准拾取 64 卦
                if (obj === this.groundDisk && hit.point && this.groundMode === "hex64") {
                    const cell = this.getHexagramByHitPoint(hit.point);
                    if (cell) {
                        this.hoveredCell = cell;
                        this.hoveredNode = { userData: { type: "hexagram_cell", cell } };
                        document.body.style.cursor = "pointer";
                        return;
                    }
                }

                while (obj && !obj.userData.type && obj.parent) {
                    obj = obj.parent;
                }

                if (obj && obj.userData.type) {
                    this.hoveredNode = obj;
                    document.body.style.cursor = "pointer";
                    return;
                }
            }

            this.hoveredCell = null;
            this.hoveredNode = null;
            document.body.style.cursor = "default";
        }

        hideDetailCard() {
            if (this.detailCardTimer) {
                clearTimeout(this.detailCardTimer);
                this.detailCardTimer = null;
            }
            const card = document.getElementById("hud-detail-card");
            if (!card) return;
            card.classList.remove("active");
            setTimeout(() => {
                if (!card.classList.contains("active")) {
                    card.style.display = "none";
                }
            }, 280);
        }

        showDetailCard(data) {
            const card = document.getElementById("hud-detail-card");
            if (!card) return;

            // 弹出检查器时，自动收拢右侧可能展开的图层显隐面板，避免右上角视觉拥堵重叠
            this.collapsePanel("right", true);

            // 清理上一轮定时器
            if (this.detailCardTimer) {
                clearTimeout(this.detailCardTimer);
                this.detailCardTimer = null;
            }

            const heroBox = document.getElementById("card-hero-box");
            const guaSymbol = document.getElementById("card-gua-symbol");
            const guaTitle = document.getElementById("card-title");
            const guaStruct = document.getElementById("card-gua-structure");
            const cardTag = document.getElementById("card-tag");
            const cardSubtag = document.getElementById("card-subtag");
            const metaLayer = document.getElementById("meta-layer");
            const metaBranch = document.getElementById("meta-branch");
            const metaDeg = document.getElementById("meta-deg");
            const metaSys = document.getElementById("meta-sys");
            const cardDesc = document.getElementById("card-desc");

            if (data.type === "hexagram") {
                const cell = data.cell;
                const m = data.meta || HEX_DATABASE[cell.num] || {
                    name: cell.name,
                    symbol: "䷀",
                    fullName: cell.name + "卦",
                    up: "天道",
                    down: "地道",
                    desc: "周易六十四卦象数节点。",
                    branch: "子",
                    deg: "90°",
                    sysLabel: "天赤道圈 (四正天道)"
                };
                if (heroBox) heroBox.style.display = "flex";
                if (cardTag) cardTag.textContent = "周易六十四卦";
                if (cardSubtag) cardSubtag.textContent = `第 ${cell.num} 卦`;
                if (guaSymbol) guaSymbol.textContent = m.symbol;
                if (guaTitle) guaTitle.textContent = `${m.fullName} (${m.name}卦)`;
                if (guaStruct) guaStruct.textContent = `上卦【${m.up}】· 下卦【${m.down}】`;

                const sideNameMap = { north: "正北", south: "正南", east: "正东", west: "正西" };
                if (metaLayer) metaLayer.textContent = `第 ${cell.layer} 层同心回廊`;
                if (metaBranch) metaBranch.textContent = `${m.branch}位 (${sideNameMap[cell.side] || ""})`;
                if (metaDeg) metaDeg.textContent = m.deg || `周天 ${cell.num * 5.625}°`;
                if (metaSys) metaSys.textContent = m.sysLabel;
                if (cardDesc) cardDesc.textContent = m.desc;

                this.currentFocusPos = new THREE.Vector3(cell.worldCenterX * 0.8, 12.0, cell.worldCenterZ * 0.8 + 2.0);
            } else if (data.type === "branch") {
                const b = data.branch;
                const sysMap = { equator: "天赤道四正", ecliptic: "黄道四季土", lunar: "白道四维(地平)" };
                if (heroBox) heroBox.style.display = "flex";
                if (cardTag) cardTag.textContent = "十二地支方位";
                if (cardSubtag) cardSubtag.textContent = `天道方位 ${b.angle}°`;
                if (guaSymbol) guaSymbol.textContent = b.name;
                if (guaTitle) guaTitle.textContent = b.title;
                if (guaStruct) guaStruct.textContent = `归属：${sysMap[b.sys]} · ${b.sub || "本位立极"}`;
                if (metaLayer) metaLayer.textContent = "天圆地方基准";
                if (metaBranch) metaBranch.textContent = `${b.name}位`;
                if (metaDeg) metaDeg.textContent = `${b.angle}°`;
                if (metaSys) metaSys.textContent = sysMap[b.sys];
                if (cardDesc) cardDesc.textContent = b.desc;
                this.currentFocusPos = null;
            } else if (data.type === "mansion") {
                const m = data.mansion;
                if (heroBox) heroBox.style.display = "flex";
                if (cardTag) cardTag.textContent = `二十八宿 · ${m.beast}`;
                if (cardSubtag) cardSubtag.textContent = `入宿${m.span}`;
                if (guaSymbol) guaSymbol.textContent = m.name;
                if (guaTitle) guaTitle.textContent = `${m.name}宿 · 距星${m.star}`;
                if (guaStruct) guaStruct.textContent = `分野：${m.fenye} · 十二星次：${m.ci}`;
                if (metaLayer) metaLayer.textContent = "天赤道周天带";
                if (metaBranch) metaBranch.textContent = `${m.branch}位`;
                if (metaDeg) metaDeg.textContent = `赤经 ${m.ra.toFixed(1)}°`;
                if (metaSys) metaSys.textContent = "天道周天经圈";
                if (cardDesc) cardDesc.textContent = m.desc;
                this.currentFocusPos = null;
            } else {
                if (heroBox) heroBox.style.display = "none";
                if (cardTag) cardTag.textContent = data.tag || "浑天架构";
                if (cardSubtag) cardSubtag.textContent = "三大坐标系";
                if (guaTitle) guaTitle.textContent = data.name || "坐标系统";
                if (metaLayer) metaLayer.textContent = "宏观浑天";
                if (metaBranch) metaBranch.textContent = "天极中枢";
                if (metaDeg) metaDeg.textContent = "360°";
                if (metaSys) metaSys.textContent = data.tag || "天赤道/黄道/白道";
                if (cardDesc) cardDesc.textContent = data.desc || "";
                this.currentFocusPos = null;
            }

            card.style.display = "flex";
            requestAnimationFrame(() => card.classList.add("active"));
        }

        // 初始化底部 24 节气滑轨的刻度标签
        initTimelineTicks() {
            const container = document.getElementById("slider-term-ticks");
            if (!container) return;
            container.innerHTML = "";
            SOLAR_TERMS_24.forEach((t, idx) => {
                const span = document.createElement("span");
                span.className = "term-tick-label" + (idx === 0 ? " active" : "");
                span.dataset.termIdx = String(idx);
                span.title = `${t.name} (黄经 ${t.lon}°) · ${t.season}`;
                // 每隔 1 个显示全名，防止窄屏挤成一团，关键二分二至高亮加粗
                if (idx % 6 === 0) {
                    span.textContent = t.name;
                    span.style.color = "#b45309";
                    span.style.fontWeight = "800";
                } else if (idx % 2 === 0) {
                    span.textContent = t.name;
                } else {
                    span.textContent = "·";
                }
                span.addEventListener("click", () => {
                    this.sliderAutoPlay = false;
                    this.orbitMotion = false;
                    this._syncPlayButtons(false);
                    this.updateSolarTermState(idx, true);
                });
                container.appendChild(span);
            });
        }

        _syncPlayButtons(isPlaying) {
            const btnPlay = document.getElementById("btn-toggle-slider-play");
            if (btnPlay) {
                btnPlay.classList.toggle("active", isPlaying);
                btnPlay.textContent = isPlaying ? "⏸ 暂停公转" : "⏵ 自动公转";
            }
            const btnOrbit = document.getElementById("btn-toggle-orbit");
            if (btnOrbit) {
                btnOrbit.classList.toggle("active", this.orbitMotion);
                btnOrbit.textContent = `日月流转: ${this.orbitMotion ? "开启" : "暂停"}`;
            }
        }

        // 绑定左下/底部节气滑轨与左上方天象仪表板事件
        bindTimelineAndDashboardEvents() {
            // 1. 左上仪表板收起/展开
            const dashboard = document.getElementById("hud-astronomy-dashboard");
            const btnToggleDash = document.getElementById("btn-toggle-astro-dashboard");
            const headerClick = document.getElementById("astro-header-click");
            const toggleDashFn = (e) => {
                if (!dashboard) return;
                e.stopPropagation();
                const isCollapsed = dashboard.classList.toggle("collapsed");
                if (btnToggleDash) btnToggleDash.textContent = isCollapsed ? "展开" : "收起";
            };
            headerClick?.addEventListener("click", toggleDashFn);

            // 2. 底部 24 节气滑块实时滑动
            const slider = document.getElementById("solar-term-slider");
            if (slider) {
                slider.addEventListener("input", (e) => {
                    this.sliderAutoPlay = false;
                    this.orbitMotion = false;
                    this._syncPlayButtons(false);
                    const val = parseFloat(e.target.value) || 0;
                    this.updateSolarTermState(val, false);
                });
            }

            // 3. 二分二至快选按钮
            document.querySelectorAll(".shortcut-btn[data-term]").forEach(btn => {
                btn.addEventListener("click", () => {
                    const tIdx = parseFloat(btn.getAttribute("data-term")) || 0;
                    this.sliderAutoPlay = false;
                    this.orbitMotion = false;
                    this._syncPlayButtons(false);
                    this.updateSolarTermState(tIdx, true);
                });
            });

            // 4. 自动公转开关
            const btnPlay = document.getElementById("btn-toggle-slider-play");
            if (btnPlay) {
                btnPlay.addEventListener("click", () => {
                    this.sliderAutoPlay = !this.sliderAutoPlay;
                    if (!this.sliderAutoPlay) this.orbitMotion = false;
                    this._syncPlayButtons(this.sliderAutoPlay);
                });
            }
        }

        // 核心天象与卦气解算算法 (Jean Meeus 天文算法 + 《易经数理秘笈》周天360°映射)
        updateSolarTermState(termIdx, syncSlider = true) {
            const wrappedIdx = ((termIdx % 24) + 24) % 24;
            this.currentTermIndex = wrappedIdx;

            const lambdaDeg = (wrappedIdx * 15.0) % 360; // 太阳黄经 λ (0°=春分)
            const lambdaRad = THREE.MathUtils.degToRad(lambdaDeg);
            const epsRad = THREE.MathUtils.degToRad(ECLIPTIC_OBLIQUITY);
            const latRad = THREE.MathUtils.degToRad(LATITUDE);

            // 1. 驱动 3D 黄道太阳体与赤纬垂足光矢
            const sunPos = new THREE.Vector3(Math.cos(lambdaRad) * SPHERE_R, 0, Math.sin(lambdaRad) * SPHERE_R)
                .applyAxisAngle(new THREE.Vector3(1, 0, 0), -epsRad);

            if (this.solarBody) {
                this.solarBody.position.copy(sunPos);
            }
            const eqFoot = new THREE.Vector3(sunPos.x, 0, sunPos.z);
            if (this.solarEquatorialFoot) {
                this.solarEquatorialFoot.position.copy(eqFoot);
            }
            if (this.solarRayLine) {
                const posArr = this.solarRayLine.geometry.attributes.position.array;
                // P0: 地心 (0,0,0) -> P1: 太阳 sunPos -> P2: 赤道垂足 eqFoot -> P3: 地心 (0,0,0)
                posArr[0] = 0; posArr[1] = 0; posArr[2] = 0;
                posArr[3] = sunPos.x; posArr[4] = sunPos.y; posArr[5] = sunPos.z;
                posArr[6] = eqFoot.x; posArr[7] = eqFoot.y; posArr[8] = eqFoot.z;
                posArr[9] = 0; posArr[10] = 0; posArr[11] = 0;
                this.solarRayLine.geometry.attributes.position.needsUpdate = true;
                this.solarRayLine.geometry.computeBoundingSphere();
            }

            // 2. 现代球面天文学精确坐标解算 (Meeus Ch.13 / Ch.25)
            const sinDec = Math.sin(epsRad) * Math.sin(lambdaRad);
            const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));
            const decDeg = THREE.MathUtils.radToDeg(decRad);

            let raRad = Math.atan2(Math.cos(epsRad) * Math.sin(lambdaRad), Math.cos(lambdaRad));
            if (raRad < 0) raRad += Math.PI * 2;
            const raDeg = THREE.MathUtils.radToDeg(raRad);

            const polarDistDeg = 90.0 - decDeg; // 北天极距 (古称去极度)
            const noonAltDeg = Math.min(90.0, 90.0 - LATITUDE + decDeg); // 洛阳(36°N)正午高度角

            // 昼夜时长计算 (不计大气折射近似)
            const cosH0 = Math.max(-1, Math.min(1, -Math.tan(latRad) * Math.tan(decRad)));
            const h0Deg = THREE.MathUtils.radToDeg(Math.acos(cosH0));
            const dayHours = (2.0 * h0Deg) / 15.0;
            const nightHours = 24.0 - dayHours;

            // 格式化工具
            const fmtDMS = (d, showSign = false) => {
                const sign = d < 0 ? "-" : (showSign ? "+" : "");
                const absD = Math.abs(d);
                const deg = Math.floor(absD + 1e-9);
                const minF = (absD - deg) * 60;
                const min = Math.floor(minF + 1e-9);
                const sec = Math.round((minF - min) * 60);
                const finalMin = sec === 60 ? min + 1 : min;
                const finalSec = sec === 60 ? 0 : sec;
                return `${sign}${deg}°${String(finalMin).padStart(2, "0")}'${String(finalSec).padStart(2, "0")}"`;
            };
            const fmtDM = (d, showSign = false) => {
                const sign = d < 0 ? "-" : (showSign ? "+" : "");
                const absD = Math.abs(d);
                const deg = Math.floor(absD + 1e-9);
                const min = Math.round((absD - deg) * 60);
                return `${sign}${deg}°${String(min === 60 ? 0 : min).padStart(2, "0")}'`;
            };
            const fmtRA = (deg) => {
                const totalH = deg / 15.0;
                const h = Math.floor(totalH + 1e-9) % 24;
                const m = Math.round((totalH - Math.floor(totalH + 1e-9)) * 60);
                return `${h}h ${String(m === 60 ? 0 : m).padStart(2, "0")}m (${deg.toFixed(1)}°)`;
            };
            const fmtHourHM = (hrs) => {
                const h = Math.floor(hrs);
                const m = Math.round((hrs - h) * 60);
                return `${h}h${String(m === 60 ? 0 : m).padStart(2, "0")}m`;
            };

            // 3. 匹配现代二十八宿真实赤经区间
            const sortedMansions = [...MANSIONS_28].sort((a, b) => a.ra - b.ra);
            let currentMansion = sortedMansions[sortedMansions.length - 1];
            for (let i = 0; i < sortedMansions.length; i++) {
                if (raDeg >= sortedMansions[i].ra) {
                    currentMansion = sortedMansions[i];
                } else {
                    break;
                }
            }
            const ruSuDeg = ((raDeg - currentMansion.ra) + 360) % 360;

            // 4. 匹配节气、梁致堂《周天360°》九宫归属与卦气字典
            const discreteIdx = Math.floor(wrappedIdx + 0.0001) % 24;
            const term = SOLAR_TERMS_24[discreteIdx];
            const hexInfo = HEX_DATABASE[term.hexNum] || { symbol: "䷀", name: "乾", fullName: "乾为天", desc: term.note };

            // 5. 刷新仪表板 DOM 与底部滑轨
            const setTxt = (id, txt) => {
                const el = document.getElementById(id);
                if (el) el.textContent = txt;
            };

            setTxt("val-solar-lon", `${fmtDMS(lambdaDeg)} (${term.name})`);
            setTxt("val-solar-ra", fmtRA(raDeg));
            setTxt("val-solar-dec", fmtDMS(decDeg, true));
            setTxt("val-solar-polardist", `${fmtDM(polarDistDeg)} ${Math.abs(decDeg) < 0.2 ? "(二分正交)" : (decDeg > 0 ? "(偏北高昼)" : "(偏南长夜)")}`);
            setTxt("val-solar-noonalt", `${fmtDM(noonAltDeg)} (90°-36°${decDeg >= 0 ? "+" : ""}${decDeg.toFixed(1)}°)`);
            setTxt("val-day-duration", `昼 ${fmtHourHM(dayHours)} / 夜 ${fmtHourHM(nightHours)}`);
            setTxt("val-mansion-pos", `${currentMansion.name}宿入宿 ${ruSuDeg.toFixed(1)}° · ${currentMansion.ci}之次`);

            setTxt("val-term-name", `${term.name} · ${term.season}`);
            setTxt("val-hexagram-name", `${hexInfo.symbol} ${hexInfo.fullName} (第${term.hexNum}卦)`);
            setTxt("val-jiugong-quadrant", `${term.palaceName} · ${term.quadrant}`);
            setTxt("val-ju-num", term.juDesc);
            setTxt("val-gui9-num", term.gui9);
            setTxt("val-hex-desc", term.note);

            const gotoBtn = document.getElementById("btn-goto-zhoutian360");
            if (gotoBtn) {
                gotoBtn.href = `../pages/zhoutian360.html?gong=${term.palace}`;
                gotoBtn.textContent = `进入《周天360°》${term.palaceName.split(" ")[0]}联动 ➔`;
            }

            setTxt("timeline-current-status", `当前日躔：${term.name} (黄经 ${fmtDM(lambdaDeg)}) · 赤纬 ${fmtDM(decDeg, true)} · 北极距 ${fmtDM(polarDistDeg)} · 洛阳正午 ${fmtDM(noonAltDeg)}`);

            if (syncSlider) {
                const slider = document.getElementById("solar-term-slider");
                if (slider) slider.value = wrappedIdx.toFixed(2);
            }

            // 同步二分二至快捷按钮与刻度高亮
            document.querySelectorAll(".shortcut-btn[data-term]").forEach(b => {
                const tVal = parseInt(b.getAttribute("data-term"), 10);
                b.classList.toggle("active", Math.abs(wrappedIdx - tVal) < 0.35 || (tVal === 0 && wrappedIdx > 23.65));
            });
            document.querySelectorAll(".term-tick-label").forEach(lbl => {
                lbl.classList.toggle("active", parseInt(lbl.dataset.termIdx, 10) === discreteIdx);
            });
        }

        animate() {
            requestAnimationFrame(() => this.animate());

            const delta = 0.016 * this.speedMultiplier;
            this.time += delta;

            // 1. 动态爆炸解剖 (Exploded View) 平滑插值动画
            this.explodeFactor = THREE.MathUtils.lerp(this.explodeFactor, this.exploded ? 1.0 : 0.0, 0.07);

            if (this.layerGroups.lunar) {
                this.layerGroups.lunar.position.y = -2.6 * this.explodeFactor;
            }
            if (this.layerGroups.horizonPlane) {
                this.layerGroups.horizonPlane.position.y = -2.6 * this.explodeFactor;
            }
            if (this.layerGroups.equator) {
                this.layerGroups.equator.position.copy(this.poleDir.clone().multiplyScalar(3.2 * this.explodeFactor));
            }
            if (this.layerGroups.hourCircles) {
                this.layerGroups.hourCircles.position.copy(this.poleDir.clone().multiplyScalar(3.2 * this.explodeFactor));
            }
            if (this.layerGroups.mansions) {
                this.layerGroups.mansions.position.copy(this.poleDir.clone().multiplyScalar(3.2 * this.explodeFactor));
            }
            if (this.layerGroups.dipper) {
                this.layerGroups.dipper.position.copy(this.poleDir.clone().multiplyScalar(3.2 * this.explodeFactor));
            }
            if (this.layerGroups.ecliptic) {
                this.layerGroups.ecliptic.position.copy(this.eclipticNormal.clone().multiplyScalar(2.0 * this.explodeFactor));
            }
            if (this.layerGroups.solarTermTicks) {
                this.layerGroups.solarTermTicks.position.copy(this.eclipticNormal.clone().multiplyScalar(2.0 * this.explodeFactor));
            }

            // 2. 相机平滑过渡 (0.14 丝滑果断响应)
            if (this.targetCamPos) {
                this.camera.position.lerp(this.targetCamPos, 0.14);
                this.controls.target.set(0, 0, 0);
                if (this.camera.position.distanceTo(this.targetCamPos) < 0.15) {
                    this.camera.position.copy(this.targetCamPos);
                    this.targetCamPos = null;
                }
            }

            // 3. 天球周日视运动 (自转)
            if (this.autoSpin && !this.targetCamPos && !this.exploded) {
                this.mainGroup.rotation.y += 0.00003 * this.speedMultiplier; // 舒缓恒定极慢速，沉静如天道运转，彻底杜绝眩晕
            }

            if (this.earthCore) {
                this.earthCore.rotateOnAxis(new THREE.Vector3(0, 1, 0), 0.0035 * this.speedMultiplier);
            }
            if (this.polarisHalo) {
                const scale = 1.0 + 0.18 * Math.sin(this.time * 3);
                this.polarisHalo.scale.set(scale, scale, scale);
            }

            // 4. 日月流转与 24 节气太阳日躔推进
            if (this.sliderAutoPlay || this.orbitMotion) {
                const nextIdx = (this.currentTermIndex + delta * 0.45) % 24;
                this.updateSolarTermState(nextIdx, true);

                const moonT = (this.time * 0.014) % 1;
                if (this.lunarPath && this.lunarBody) {
                    this.lunarBody.position.copy(this.lunarPath.getPointAt(moonT));
                }

                if (this.equatorPulses && this.equatorPath) {
                    const pos = this.equatorPulses.geometry.attributes.position.array;
                    const count = pos.length / 3;
                    for (let i = 0; i < count; i++) {
                        const frac = (i / count - this.time * 0.08) % 1;
                        const p = this.equatorPath.getPointAt((frac + 1) % 1);
                        pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
                    }
                    this.equatorPulses.geometry.attributes.position.needsUpdate = true;
                }

                if (this.corridorPulse) {
                    const posSi = getBranch3DPos(BRANCHES[5]);
                    const posHai = getBranch3DPos(BRANCHES[11]);
                    const alpha = 0.5 + 0.5 * Math.sin(this.time * 2.2);
                    this.corridorPulse.position.lerpVectors(posSi, posHai, alpha);
                }
            }

            // 5. 地盘卦格选中金石工笔呼吸动效 (底色微光 + 金线锐利发光，无突兀冲天粗光柱)
            if (this.hexHighlightGroup && this.hexHighlightGroup.visible) {
                const breathe = 0.28 + 0.10 * Math.sin(this.time * 4.5);
                this.hexHighlightMesh.material.opacity = breathe;
                this.hexHighlightEdges.material.opacity = 0.82 + 0.16 * Math.sin(this.time * 4.5);
            }

            // 6. 实时动态视线遮挡动力学检测 (Dynamic View Occlusion Culling)
            // 无论用户是点击了俯瞰按钮，还是用鼠标任意拖拽旋转、缩放推进：
            // 只要视线从上方俯瞰地盘 (Y > 3.0 且俯冲倾角明显)，自动避让并隐退一切中心遮挡天体与穿心粗轴！
            const camPos = this.camera.position;
            const hDist = Math.hypot(camPos.x, camPos.z);
            const isTopDownView = this.isTopViewActive || (camPos.y > 3.0 && (camPos.y / Math.max(hDist, 0.001)) > 0.42);

            if (isTopDownView) {
                // 彻底零遮挡：隐退紫微极轴、地心球、北斗七星、天门地户通衢粗轴、空间十字交叉轴与大名牌
                if (this.polarHubGroup && this.polarHubGroup.visible) this.polarHubGroup.visible = false;
                if (this.earthCoreGroup) this.earthCoreGroup.visible = false;
                if (this.layerGroups.dipper && this.layerGroups.dipper.visible) this.layerGroups.dipper.visible = false;
                if (this.layerGroups.corridor && this.layerGroups.corridor.visible) this.layerGroups.corridor.visible = false;
                if (this.layerGroups.axesCross && this.layerGroups.axesCross.visible) this.layerGroups.axesCross.visible = false;
                if (this.layerGroups.masterPlaques && this.layerGroups.masterPlaques.visible) this.layerGroups.masterPlaques.visible = false;
            } else {
                // 侧视或远景时，依据用户设定的图层开关自然还原
                if (this.polarHubGroup && this.polarHubGroup.visible !== this.layers.sphere) {
                    this.polarHubGroup.visible = this.layers.sphere;
                }
                if (this.earthCoreGroup && this.earthCoreGroup.visible !== this.layers.sphere) {
                    this.earthCoreGroup.visible = this.layers.sphere;
                }
                if (this.layerGroups.dipper && this.layerGroups.dipper.visible !== this.layers.dipper) {
                    this.layerGroups.dipper.visible = this.layers.dipper;
                }
                if (this.layerGroups.corridor && this.layerGroups.corridor.visible !== this.layers.corridor) {
                    this.layerGroups.corridor.visible = this.layers.corridor;
                }
                if (this.layerGroups.axesCross && this.layerGroups.axesCross.visible !== this.layers.axesCross) {
                    this.layerGroups.axesCross.visible = this.layers.axesCross;
                }
                if (this.layerGroups.masterPlaques && this.layerGroups.masterPlaques.visible !== this.layers.masterPlaques) {
                    this.layerGroups.masterPlaques.visible = this.layers.masterPlaques;
                }
            }

            this.controls.update();
            this.renderer.render(this.scene, this.camera);
        }
    }

    if (document.readyState === "loading") {
        window.addEventListener("DOMContentLoaded", () => {
            window.celestialEngine = new CelestialSphereMasterEngine();
        });
    } else {
        window.celestialEngine = new CelestialSphereMasterEngine();
    }
})();
