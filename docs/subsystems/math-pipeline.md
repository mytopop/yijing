# 数理推演流水线与五大/七数定律 (Math Pipeline & Laws)

本子系统涵盖任意正整数的降维流水线计算、天象五大定律、939697 七数律、用矩 81 运动规律与五行三元九运大数跃迁演示。它不负责 64 卦爻辞展示或 Stellarium 外部通信。

## Responsibilities and sources of truth

| Part | Responsibility | Source |
| --- | --- | --- |
| 任意数 12 步推演流水线 | 输入正整数做数字归九、模 81、模 12 落宫及 N×k(1..12) 跳跃明细 | [`js/pipeline.js`](../../js/pipeline.js) (`calculatePipeline`, `getDigitalRoot`), [`pages/pipeline.html`](../../pages/pipeline.html) |
| 天象五大定律 | $10^n$ 守恒律、数 7 十二芒星、360° 分割归九、三合局与数 6 天地门 | [`js/laws.js`](../../js/laws.js) (`updateLaw1`, `updateLaw2`, `updateLaw3`), [`pages/laws.html`](../../pages/laws.html) |
| 939697 七数律 | 数 3/6/9/7 乘积在赤/黄/白三道周期响应 | [`js/qishu939697.js`](../../js/qishu939697.js), [`pages/qishu939697.html`](../../pages/qishu939697.html) |
| 用矩 81 与三元九运 | 1~12 矩行数总表、324 天德滑动演算、三合五合与三元九运定位 | [`js/ju81.js`](../../js/ju81.js), [`js/wuxing.js`](../../js/wuxing.js), [`pages/ju81.html`](../../pages/ju81.html), [`pages/wuxing.html`](../../pages/wuxing.html) |

上述离散数论基准以 [`tools/易经数理验算器.py`](../../tools/易经数理验算器.py) 与各页内嵌公式共同作为对照参考，后续原生桌面端重构须将该层纯数学逻辑抽离为唯一核心库。

## Runtime paths

1. 用户在输入控件提交正整数（如 `70000` 或公元年份 `2024`）或选择律法/步长 `k`。
2. 调用数位归约（`getDigitalRoot`）、模 81 定位落宫及模 12 地支坐标投影，计算 12 步或各定律序列。
3. 将结果同步更新至页面推演卡片、太乙九宫阵图高亮以及右侧 3D 轨道轨迹。

## State and transitions

- 所有演算均基于当前页面输入框数值或选中的定律参数即时无状态重算，无持久化写入。

## Contracts and constraints

- **模 12 零余约定**：`n % 12 === 0` 在地支坐标系中必须统一映射为 `12`（即 `亥` 位，白道万物系统），不得误落成索引 `0`（`子`）。
- **众和数（Digital Root）边界**：`0` 返回 `0`；正整数反复逐位求和收敛于 `1..9`，不得与“模 9 余 0 转为 9”之外的负数/小数产生错误截断。

## Failure and compatibility behavior

- 对空输入、负数、非数字或过大精度溢出输入，应在界面明确提示“请输入合法正整数”并维持上一次有效展示，不得静默展示 `NaN` 或错误结果。

## Verification

- JS 语法检查：`python tools/check_repo.py --lint` 覆盖上述全部 JS 文件。
- 算法单元测试：`python -m unittest discover -s tests -p "test_*.py" -v` 验证模 12 落宫、跳跃多边形序列与众和数归九律。

## Not covered

- 各页面目前存在未完全抽离的重复 3D 骨架与九宫渲染函数，待重构阶段收敛。
- 面向个人实际日常推演/实用查询的高阶输出流程尚未完全实现（待后续通过 Issue 明确规则后补齐）。
