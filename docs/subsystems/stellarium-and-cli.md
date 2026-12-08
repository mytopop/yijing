# Python 离线验算工具链与 Stellarium 联动 (Offline CLI & Stellarium Bridge)

本子系统承担脱离浏览器运行的离散数学模型独立验算、原书图表高精重绘，以及与开源天文软件 Stellarium 联动（八字反查公历时刻跳转与太乙九宫观星台全景地景生成），也是未来演进为原生 Windows `.exe` 后端算力引擎的基础层。

## Responsibilities and sources of truth

| Part | Responsibility | Source |
| --- | --- | --- |
| 易经数理离散数学验算器 | 独立运行模 12、跳步多边形、归九与图件核对 | [`tools/易经数理验算器.py`](../../tools/易经数理验算器.py) |
| 八字时空穿梭引擎 | 解析四柱八字并借 `borax` 反查公历日期与联动 Stellarium | [`bazi_warp.py`](../../bazi_warp.py) |
| Stellarium 太乙九宫地景生成器 | 生成 `landscape.ini` 与 `4096×2048` 观星台全景贴图至 Stellarium 地景目录 | [`generate_taiyi_landscape.py`](../../generate_taiyi_landscape.py) |
| 天球与太乙矩阵制图脚本 | 生成九宫大表、天元易矩及天球模型辅助图 | [`tools/generate_9_palaces_tables.py`](../../tools/generate_9_palaces_tables.py), [`tools/generate_celestial_sphere_model.py`](../../tools/generate_celestial_sphere_model.py), [`tools/generate_tianyuan_yiju.py`](../../tools/generate_tianyuan_yiju.py) |
| 仓库质量检查门禁 | 静态 Lint（`py_compile` + `node --check` + 链接/占位符/emoji 校验）与全量回归测试调度 | [`tools/check_repo.py`](../../tools/check_repo.py) |

## Runtime paths

1. 验算与检查路径：`python tools/check_repo.py --full` 先执行静态 Lint，再调用 `unittest` 运行 `tests/test_*.py`。
2. 地景生成路径：`generate_taiyi_landscape.py` 读取环境变量 `APPDATA` 定位 `Stellarium/landscapes/taiyi_jiugong`，写出 `landscape.ini`（UTF-8）与 `taiyi_spherical.png`。
3. 八字逆推路径：`bazi_warp.py` 解析输入四柱文本 -> 调用 `borax.calendars.lunardate.LunarDate` 搜索匹配公历日与时辰 ->（可选）通过本地 HTTP 接口发给运行中的 Stellarium。

## State and transitions

- 脚本除 `generate_taiyi_landscape.py` 写出地景文件、制图脚本生成图片外，其余无持久化运行状态。

## Contracts and constraints

- **环境变量沙箱强制隔离**：测试或 CI 运行 `generate_taiyi_landscape.py` 必须事先用临时目录覆盖 `APPDATA`（及 `HOME`/`USERPROFILE`），禁止覆写宿主真实 `%APPDATA%\Stellarium` 目录（参见 [`../environments.md`](../environments.md#sandbox-rules)）。
- **显式缺包与失败报错**：`bazi_warp.py` 在缺少 `borax` 或解析八字不足四柱时，必须明确打印缺失原因与安装提示并安全退出，不得猜字凑柱。
- **绘图中英字体规约**：任何由 Python `matplotlib` 生成的研究图件均遵循 `Times New Roman` + `宋体`（禁用无衬线字体与中文内联 `$...$` mathtext 触发缺字方块）。

## Failure and compatibility behavior

- 当 Stellarium 本地服务未启动时，通信步骤明确报告连接失败原因，不伪造成功跳转。
- `tools/易经数理验算器.py` 在未安装外部可选绘图库或无 GUI 环境下以 `Agg` 后端运行（如需执行）。

## Verification

- `python tools/check_repo.py --lint`：校验所有 `.py` 字节码编译、`js/*.js` 语法、Markdown 链接与禁止规则。
- `python tools/check_repo.py --full`：运行 `tests/` 单元测试套件（含在临时目录沙箱下验证核心算法与工具模块）。
- Live Stellarium 联调：仅在运行有 Stellarium RemoteControl 的本机 Windows 11 桌面手工或专项脚本验证；无 Stellarium 进程的环境下显式标记为 `not run`。

## Not covered

- `bazi_warp.py` 尾部（60 行之后）尚未完全模块化与接入原生桌面界面，且暂未构建正式的 PySide6/PyInstaller 打包脚本（待独立桌面选型与迁移 Issue 落地）。
