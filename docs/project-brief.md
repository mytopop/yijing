# Project brief

This is the document an agent reads before deciding whether a request is in
scope. It is written by the maintainer, not by an agent. Keep it short enough
to be read in one sitting and specific enough to settle a borderline case.

## What it is

易经数理秘笈 (Yijing Mathematics) is 面向易学与古天文研究者，将《易经数理秘笈》的离散数理法则与古天文浑天坐标系离线可视化、验算并最终重构为纯原生 Windows 桌面程序的单机软件.

本软件将梁致堂《易经数理秘笈》中的模 12 落宫、矩 81、周天 360 度纪气大表、六十四卦拓扑以及古天文三大坐标系（天赤道、黄道、白道地平）和现代球面天文学（黄经、赤经、赤纬、北极距与二十八宿）结合在统一交互台面中；目前以零构建 HTML5/Three.js 网页原型与 Python 算力/Stellarium 工具链运行，最终将整体重构打包为可独立离线安装的 Windows `.exe` 桌面程序。

## Who it is for

- **主要用户**：易经数理学习者、古天文学与历法爱好者、需要对照《易经数理秘笈》大表与 Stellarium 实测星空的独立研究者。
- **次要用户**：对离散数学模运算可视化、传统浑天仪三维仿真感兴趣的开发者与开源贡献者。

## Who it is not for

- 寻求线上即时付费算命、神鬼吉凶附会或抽签娱乐营销号的用户。
- 期望多人在线协作、云端同步账户或跨端移动端 App 的场景（本项目以本地 Windows 单机研究工作台为边界）。

## What it refuses to do

These are product boundaries, not implementation limits. A request that
crosses one is declined with a link to this section.

- **不联网上报、不设用户账号与后端服务**：绝不通过第三方服务器中继请求，不收集任何遥测、设备指纹或个人推算记录。
- **不内置商业算命/引流/打赏/广告入口**：拒绝任何商业付费占卜接口、返佣链接、第三方 API 代理或插件带货逻辑。
- **不以玄学臆测替代数理推导**：所有数理演算结果必须严格对应模运算定义或古天文球面三角公式，绝不生搬硬套凑数。
- **不代管用户敏感凭证**：不读取或上传用户的系统密钥、浏览器 Cookie 或非本软件范围的本地私有文件。

## Quality bar

What "done" means beyond "it compiles":

- **数理与天文计算可独立自证**：每一项核心数理法则与节气球面坐标转换均须有可脱离界面运行的单元测试覆盖，修改公式必须对照原书与天文实测验算。
- **界面零遮挡、无报错、符合宋代金石审美**：3D 浑天仪与大表在常规与窄窗口下不得文字裁切或控制台报错（WebGL/NaN 零容忍）；界面保持玄青苍穹配赤金/朱砂色系、衬线字体，**严禁引入 emoji 字符**。
- **用户设置与操作永不静默破坏**：用户修改的本地配置、历史输入与 Stellarium 外部目录仅在用户明确动作或沙箱隔离下操作，任何破坏性变更均须可逆或有备份。
- **错误提示明确**：文件解析、八字反查或软件联动失败时，明确指出失败项与下一步处理建议，绝不静默返回空值假装成功。

## Supported environment

| Item | Supported |
| --- | --- |
| Platforms | Windows 11 (目标 .exe 安装包交付平台与主实测平台) |
| Surfaces | 当前可运行原型为 Web UI（11 个交互页）；目标交付面为纯原生 Windows 桌面 GUI (.exe) 与辅助 CLI 工具（tools/、bazi_warp.py） |
| Versions | 当前主线 `main`（Web 原型处于 0.x 演进期；后续原生桌面 `.exe` 自 `v1.0.0` 起按最新两个次版本维护） |
| Data formats | JSON 配置、UTF-8 Markdown/CSV 导出、`landscape.ini` + 贴图（Stellarium 地景格式）、标准八字四柱文本输入 |

Anything outside this table (macOS / Linux 桌面端、移动浏览器、在线部署服务) is best-effort, and the reply says so.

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

- 原生 Windows `.exe` 重构最终锁定 `Python 3.12 + PySide6 (Qt6) + PyInstaller` 还是 `C++/Qt` 或 `C#/.NET`？（需在启动大规模原生重写 Issue 前由维护者最终选定技术栈并写入 `decisions.md`。）
- 现有 Web 端 11 个页面的八字/节气个人研判实用功能（如日常流年流日气数落盘输出）的具体展示字段与导出格式。
