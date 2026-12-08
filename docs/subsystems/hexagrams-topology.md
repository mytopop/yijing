# 六十四卦六爻拓扑与地盘交互 (64 Hexagrams Topology & Ground Dial)

本子系统负责周易六十四卦的全量数据索引、6 爻直列网格与爻辞联动展示，以及 3D 浑天仪底部“六层同心回廊六十四卦方阵”的纹理绘制与几何反查拾取。它不负责 24 节气天文坐标计算。

## Responsibilities and sources of truth

| Part | Responsibility | Source |
| --- | --- | --- |
| 64 卦全息拓扑展示馆 | 64 卦检索、六爻 5 栏直列网格、单爻点击高亮及再点取消 | [`js/hexagrams.js`](../../js/hexagrams.js) (`renderHexagramDetail`, `bindYaoRowEvents`), [`pages/hexagrams.html`](../../pages/hexagrams.html) |
| 浑天仪内置 64 卦字典与地盘 | 64 卦数理字典 `HEX_DATABASE`、4096×4096 地盘拓片绘制与射线拾取逆算 | [`js/coordinates12.js`](../../js/coordinates12.js) (`HEX_DATABASE`, `generateGroundHex64Texture`, `getHexagramByHitPoint`) |

`HEX_DATABASE` 与 [`js/hexagrams.js`](../../js/hexagrams.js) 共同承载 64 卦序号（1–64）、卦符（`䷀`–`䷿`）、上下卦与数理释义，修改任意卦象定义须检查两处是否同步。

## Runtime paths

1. 在 `hexagrams.html`：选中某卦（或从太乙阵图点击触发） -> `renderHexagramDetail` 渲染六爻网格 -> 点击单爻触发爻辞解释，再次点击同一爻取消高亮（Toggle Off）。
2. 在 `coordinates12.html`：生成 4096×4096 宋刻地盘贴图并记录每个卦格像素边界至 `this.hexCellData` -> 用户切换“六十四卦方阵 / 八十一数洛书 / 太乙九宫”三种地盘纹理模式。

## State and transitions

- `hexagrams.js` 维护当前选中卦序号与选中爻索引；`coordinates12.js` 维护 `this.groundMode`（`"hex64"` | `"luoshu81"` | `"taiyi"`）。

## Contracts and constraints

- 六十四卦地盘与十二地支正南午位（`+Z`）、正北子位（`-Z`）、正东卯位（`+X`）、正西酉位（`-X`）严格对齐，极轴俯瞰模式下文字方向保持正南朝上不颠倒。
- 地盘点击高亮功能按维护者既定设计已关闭干扰性色块（`triggerHexagramHighlight` 保持纯净），改动须事先确认。

## Failure and compatibility behavior

- 当查找不到指定卦号时安全回落或提示未知，不得崩溃抛出未捕获异常。

## Verification

- JS 语法检查：`node --check js/hexagrams.js`、`node --check js/coordinates12.js`。
- 原生桌面版迁移前需把散落在 `hexagrams.js` 与 `coordinates12.js` 的 64 卦数据收敛为统一数据源并配单元测试。

## Not covered

- 两处 64 卦数据表（`hexagrams.js` 与 `coordinates12.js`）目前尚未合并成单一 JSON/模块真源。
