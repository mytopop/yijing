# Project brief

This is the document an agent reads before deciding whether a request is in
scope. It is written by the maintainer, not by an agent. Keep it short enough
to be read in one sitting and specific enough to settle a borderline case.

## What it is

易经数理秘笈 (Yijing Mathematics) is 面向易学与古天文研究者，将《易经数理秘笈》的离散数理法则与古天文浑天坐标系离线可视化、验算并重构为纯原生 Windows 单文件绿色桌面程序 (`.exe`) 的单机软件.

本软件将梁致堂《易经数理秘笈》中的模 12 落宫、矩 81、周天 360 度纪气大表、六十四卦象数理以及古天文三大坐标系（天赤道、黄道、白道地平）、四大圈和现代球面天文学（黄经、赤经、赤纬、北极距与二十八宿）整合在本地桌面工作台中；允许提供严谨的个人数理/天文推演（自定义观测经纬度、输入时间/数字/八字输出对应黄赤道坐标、24 节气天象、九宫落宫与 64 卦象数参考），最终以纯原生 `PySide6 + PyOpenGL + PyInstaller` 单文件绿色 `.exe` 形式交付。

## Who it is for

- **主要用户**：易经数理研究者、古天文学与历法爱好者、需要对照《易经数理秘笈》大表与天象星历的独立研究者，以及希望通过时间/数字/八字进行严谨数理与天文落宫查验的个人用户。
- **次要用户**：对离散数学模运算可视化、传统浑天仪三维仿真感兴趣的开发者与开源贡献者。

## Who it is not for

- 寻求线上即时付费算命、神鬼吉凶铁口直断、风水改运建议或营销引流的用户。
- 期望引入大六壬、奇门遁甲、紫微斗数等《易经数理秘笈》以外其他术数体系排盘功能的用户。
- 期望多人在线协作、云端同步账户或跨端移动端 App 的场景。

## What it refuses to do

These are product boundaries, not implementation limits. A request that
crosses one is declined with a link to this section.

- **不联网上报、不设用户账号与后端服务**：绝不通过第三方服务器中继请求，不收集任何遥测、设备指纹或个人推算记录。
- **不内置商业算命/引流/打赏/广告入口**：拒绝任何商业付费占卜接口、返佣链接、第三方 API 代理或插件带货逻辑。
- **不做神鬼吉凶断语与无关术数扩张**：允许围绕本软件体系输出客观天文坐标、节气、九宫数理及卦象参考，坚决拒绝无依据的吉凶铁口直断、风水改运以及奇门遁甲/大六壬/紫微斗数等无关术数扩展。
- **不内嵌 Web 浏览器壳**：原生 `.exe` 界面与三维浑天仪均使用纯原生 Qt/OpenGL 控件实现，绝不内嵌 Chromium/WebView2/WebEngineView 充当壳层。
- **不代管用户敏感凭证**：不读取或上传用户的系统密钥、浏览器 Cookie 或非本软件范围的本地私有文件。

## Quality bar

What "done" means beyond "it compiles":

- **数理与天文计算可独立自证**：每一项核心数理法则与节气球面坐标转换均须有可脱离 GUI 运行的单元测试覆盖，修改公式必须对照原书与天文球面公式验算。
- **绿色便携与中文路径零障碍**：单文件 `.exe` 放入任意含中文和空格的目录或 U 盘即可双击运行，冷启动不超过 3 秒、无控制台黑框弹出（`--noconsole`），退出后无后台残留进程。
- **用户设置与操作永不静默破坏**：用户修改的观测经纬度、主题和记录统一持久化于同级 `data/` 目录，软件升级不丢失且不静默覆盖用户已设值；外部导出（如 Stellarium `.ssc` / 地景文件）只在用户明确点击后写出。
- **界面零遮挡、无报错、符合宋代金石审美**：3D OpenGL 渲染无错误且窗口缩窄时不裁切控件；默认宋代金石暖玉与深玄青天空，支持一键切换夜观/日读主题；**全仓与界面严禁使用 emoji 字符**。
- **错误提示明确**：文件解析、八字反查或目录写入失败时，明确指出失败原因与下一步处理建议，绝不静默吞错或返回假数据。

## `v0.1.0` 首版发布及格线

首个正式对用户交付的 Windows `.exe` Release（`v0.1.0`）至少须稳定包含以下可运行原生模块，并由 GitHub Actions 自动编译附带单文件 `.exe` 产出：

1. 纯原生 `PySide6` 主窗口（左侧导航栏 + 右侧主工作区，支持夜观/日读一键切换与 `data/` 持久化）。
2. 纯原生 `PyOpenGL` 3D 浑天仪（支持赤道/黄道/白道/子午/卯酉圈、天顶垂线、24 节气太阳滑轨、鼠标旋转缩放与实时天文/卦气双轨解算）。
3. 太乙九宫 81 宫阵图联动（支持 1~N 矩跃迁、模 12 三道着色）与周天 360° 大表查询。
4. 任意正整数 12 步数理推演流水线（模 81 / 模 12 / 数字归九 / 跳跃明细）。
5. 八字与时间推演及 Stellarium `.ssc` / 地景脚本导出面板。

## Supported environment

| Item | Supported |
| --- | --- |
| Platforms | Windows 11 (目标单文件便携 `.exe` 交付平台与主实测平台) |
| Surfaces | 原生 Windows 桌面 GUI (`.exe`) + 辅助 Python CLI（`tools/`、`bazi_warp.py`、`generate_taiyi_landscape.py`）；Web 原型（11 个页面）仅作交接期对照保留 |
| Versions | 当前主线 `main`（Web 原型处于 0.0.x 对照期；原生桌面端自 `v0.1.0` 起按最新两个次版本维护） |
| Data formats | 软件同级 `data/` 下 JSON 配置与记录、UTF-8 Markdown/CSV 导出、`landscape.ini` + `.png` 贴图、`.ssc` 脚本、标准四柱八字输入 |

Anything outside this table (macOS / Linux 桌面端、移动浏览器、在线部署服务) is best-effort, and issues asking only for unsupported OS installers are closed cleanly with a pointer here.

## How this project is maintained

Code is written, reviewed, merged and released by agents. A human keeps
direction, taste and the gates. The operating rules are in
[`code-standards.md`](code-standards.md); the loops are in
[`loops/`](loops/); the decisions are in [`decisions.md`](decisions.md).

The maintainer's involvement:

- sets the brief and the decisions;
- clears anything the harm check stops;
- decides the block list;
- owns the public voice in a crisis;
- reviews the loops' weekly reports.

## Open questions

Questions the project has not settled. An agent does not answer one by
choosing; it escalates.

- 个人日常推演报告（输入时间、地点、数字或八字后汇总输出）的最终导出文本排版格式与随软件附带的常用城市经纬度预设清单。
