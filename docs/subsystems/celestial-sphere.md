# 三维浑天天球仪与天象解算引擎 (3D Celestial Sphere & Ephemeris Solver)

本子系统负责构建并渲染《易经数理秘笈》古天文三大坐标系三维浑天仪模型（天赤道、黄道、白道地平）、古天文四大圈基准（子午圈、卯酉圈、天顶天底垂线）、二十八宿立体星官，以及按太阳黄经实时反算现代天体物理参数与周天卦气的双轨解算。它不负责九宫 9×9 矩阵表的独立算式推导或桌面 `.exe` 窗口宿主管理。

## Responsibilities and sources of truth

| Part | Responsibility | Source |
| --- | --- | --- |
| 全景 3D 浑天引擎与双轨解算器 | 三维场景、四大圈、24节气齿、太阳光矢与天文/卦气计算 | [`js/coordinates12.js`](../../js/coordinates12.js) (`CelestialSphereMasterEngine`, `updateSolarTermState`) |
| 天球 HUD 与仪表板宿主页 | 左上双栏解算卡、底部 24 节气滑轨、左右折叠抽屉 | [`pages/coordinates12.html`](../../pages/coordinates12.html) |
| 首页 3D 浑天缩略模型 | 首页左栏基础三环 3D 渲染与矩阵点击联动 | [`js/home.js`](../../js/home.js) (`HomePureMath3DEngine`), [`index.html`](../../index.html) |

天文常数唯一真源锁定在 [`js/coordinates12.js`](../../js/coordinates12.js)：洛阳观测纬度 `LATITUDE = 36.0`，黄赤交角 `ECLIPTIC_OBLIQUITY = 23.44`，十二地支定义 `BRANCHES` 与二十四节气卦气字典 `SOLAR_TERMS_24`。

## Runtime paths

1. 页面加载后 `DOMContentLoaded` 实例化 `CelestialSphereMasterEngine`，依次创建 `scene`、四大圈（`createFourGreatCircles`）、地平白道（`createHorizonLunarSystem`）、天赤道与 24 小时经圈（`createEquatorialSystem`）、黄道与 24 节气刻度齿（`createEclipticSystem`）、二十八宿（`create28MansionsRing`）与太阳月亮（`createCelestialBodies`）。
2. 初始化滑轨刻度（`initTimelineTicks`）并调用 `updateSolarTermState(0, true)` 对齐春分 `0°` 状态。
3. 用户拖动底部滑轨、点击节气珠或开启自动公转时，`updateSolarTermState(termIdx, syncSlider)` 根据 `lambdaDeg = termIdx * 15` 计算太阳 3D 坐标及赤道垂足，同时按球面三角公式解算赤经 $\alpha$、赤纬 $\delta$、北天极距 $p = 90^\circ - \delta$、洛阳正午高度角、昼夜时长及匹配 `MANSIONS_28` 入宿度。
4. 点击仪表板右下角链接携带 `?gong=<1..9>` 跳转至周天 360° 大表。

## State and transitions

- `this.layers` 保存 19 个三维图层的显隐布尔值：默认开启 `meridian`（子午圈）与 `solarTermTicks`（黄道节气齿）；默认关闭 `primeVertical`（卯酉圈）、`zenithAxis`（天顶天底垂线）与 `hourCircles`（赤道经圈）。
- `this.currentTermIndex`（`0..23.99`）记录当前太阳连续节气游标；`this.sliderAutoPlay` / `this.orbitMotion` 为动画推进开关，手动拖动滑轨时会自动置为暂停。
- `horizonPlane`、`meridian`、`primeVertical`、`zenithAxis` 直接挂载于 `this.scene`（测站固定不动）；天赤道、黄道、二十八宿等随天球挂载于 `this.mainGroup`（遵循“天动地静”）。

## Contracts and constraints

- **零 `NaN` 几何体约束**：`CatmullRomCurve3(..., true)` 的输入点集绝不能包含首尾完全重合点（须 `.slice(0, -1)`），或改用 `TorusGeometry`；坐标偏移数组严禁误写圆括号（如 `(-0.2, 0.3)`），否则产生 `NaN` 导致 Three.js 报错与星宿消失。
- **物理方位不可反转**：正南午位在 `+Z`、正北子位在 `-Z`、正东卯位在 `+X`、正西酉位在 `-X`，夏至太阳在午位抬升 `+23.44°`，冬至在子位沉潜 `-23.44°`。

## Failure and compatibility behavior

- 当视口宽度窄于 `1440px` 时隐藏副标题并收紧顶部题签间距，防止右侧按钮遮挡。
- 当切换为“紫微极轴俯瞰”或俯视倾角大于阈值时，自动隐藏中心紫微星柱与北斗七星，避让地盘文字；切回侧视按图层开关恢复。

## Verification

- 语法静态检查：`node --check js/coordinates12.js`（包含在 `python tools/check_repo.py --lint` 中）。
- 数理回归单元测试：`python -m unittest discover -s tests -p "test_*.py" -v` 验证黄赤坐标转换与 24 节气参数。
- 实机浏览器验证：本地启动静态服务访问 `pages/coordinates12.html`，确认控制台 `0 errors`、滑轨数值随春分/夏至/秋分/冬至正确刷新，四大圈开关与 `?gong=` 跳转正常（无头 CI 默认不跑 WebGL）。

## Not covered

- 当前为 WebGL/Three.js r128 原型实现，尚未迁移至目标原生 Windows 桌面端 3D 视图。
- 暂未支持用户在 UI 中实时输入自定义经纬度改变本地正午高度计算（当前锁定洛阳 `36°N`）。
