# 太乙九宫与周天 360° 矩阵引擎 (Taiyi 81-Palace & Zhoutian 360° Matrix)

本子系统实现梁致堂《易经数理秘笈》中的太乙九宫八十一数阵图、原书九宫纪气 9×9 大表（坎一宫至离九宫）以及《周天 360°》五大解构表与跨页定位联动。它不负责通用任意正整数 12 步流水线或八字干支历法反查。

## Responsibilities and sources of truth

| Part | Responsibility | Source |
| --- | --- | --- |
| 周天 360° 大表与跨页入口 | 9 宫大表切换、4 象/6 步/81 矩/归九 4 张分表、URL `?gong=` 参数响应 | [`js/zhoutian360.js`](../../js/zhoutian360.js), [`pages/zhoutian360.html`](../../pages/zhoutian360.html) |
| 九宫纪气 9×9 全解馆 | 原书 P246–252 九宫独立 9×9 矩阵单格与整行推导 | [`js/jiugong_tables.js`](../../js/jiugong_tables.js), [`pages/jiugong_tables.html`](../../pages/jiugong_tables.html) |
| 九宫七输入通用推演 | 7 行参数自由输入与树状推演递算动画 | [`js/jiugong_qi.js`](../../js/jiugong_qi.js), [`pages/jiugong_qi.html`](../../pages/jiugong_qi.html) |

太乙八十一数洛书九宫真源数组为 `LUOSHU_PALACES_EXACT` 与 `TAIYI_81_SUB_LABELS`，周天各宫基数为 `ZHOUTIAN_360_PALACES_INFO`（位于 [`js/zhoutian360.js`](../../js/zhoutian360.js)）。

## Runtime paths

1. 页面初始化时加载 3D 陪衬引擎（如 `ZhoutianPureMath3DEngine`）并渲染中心 9×9 太乙阵图 `renderLuoshuTaiyi9x9Matrix`。
2. 解析 `window.location.search` 中的 `?gong=1..9` 参数：若合法则直接高亮对应宫位按钮与九宫阵图区域并渲染大表（见 [`js/zhoutian360.js`](../../js/zhoutian360.js) 尾部初始化逻辑）。
3. 用户点击矩阵单元格、矩度切换按钮（1 矩至 N 所在矩）或右侧大表行列时，同步高亮九宫位置与右侧三维轨道。

## State and transitions

- `currentJu`：当前矩度索引（`0` 表示第 1 矩 `1~81`，递增以 `+81` 平移阵图全部格数）。
- `currentActivePalace`：当前选中的宫位（`"1"`..`"9"`）。
- 所有状态仅存于浏览器内存，刷新页面即重置（除非通过 URL 查询参数 `?gong=` 指定入口）。

## Contracts and constraints

- **三系统模 12 着色映射**：余数 `{1,4,7,10}`（子午卯酉）归属赤道红色；`{2,5,8,11}`（丑辰未戌）归属黄道绿色/赤金；`{3,6,9,0}`（寅申巳亥）归属白道蓝色。
- **跨页跳转约定**：`pages/zhoutian360.html?gong=<N>`（`N ∈ 1..9`）为对外兼容接口，由 [`celestial-sphere.md`](celestial-sphere.md) 主动触发，修改时须两端同步检查。
- **Known sibling duplication**：`renderLuoshuTaiyi9x9Matrix`、`switchJuTier`、`handleTaiyiCellClick` 目前在多个子页 JS 文件中各自复制了一份；后续修复此类逻辑 Bug 时必须同时核对全部兄弟文件。

## Failure and compatibility behavior

- 当 URL 中的 `?gong=` 超出 `1..9` 范围或非数字时，忽略非法参数并安全回落到默认坎一宫（`"1"`），不报错崩溃。

## Verification

- JS 语法检查：`node --check js/zhoutian360.js`、`node --check js/jiugong_tables.js`、`node --check js/jiugong_qi.js`。
- 数学一致性单元测试：在 `tests/` 中核对洛书九宫各宫 9 数与矩偏移公式。
- 浏览器联调验证：由 `coordinates12.html` 点击夏至后跳转 `zhoutian360.html?gong=2`，核对“黄标二宫 (坤二土)”自动选中。

## Not covered

- 原生 Windows 桌面端重构时需将多页重复的 `renderLuoshuTaiyi9x9Matrix` 收敛为唯一核心逻辑。
