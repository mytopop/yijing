# Decisions

An agent can follow a rule it can read. It cannot infer taste, so the
decisions that would otherwise be re-litigated every week are written here.
Read this before choosing a default, a behavior, a layout, a dependency or a
compatibility policy.

**A recorded decision is not reversed by a drive-by change.** If a request
needs one changed, the agent says which decision it conflicts with and asks
the maintainer. A change that silently reverses one is a review finding, not a
feature.

## What belongs here

- A choice a reasonable person could have made differently, and the reason.
- A behavior that looks like a bug but is deliberate.
- A compatibility promise, and how long it lasts.
- A taste decision: visual language, motion, density, copy tone.
- A security or privacy boundary.
- A "we tried X and it failed" that would otherwise be retried.

## What does not

- How the code works. That is a subsystem reference.
- What a command does. That is the README.
- A rule that applies to every change. That is
  [`code-standards.md`](code-standards.md).
- A task in progress. That is an issue.

## Format

```markdown
### <Short title, as a sentence>

- **Decision:** <what is true now.>
- **Why:** <the reason, including the constraint that forced it.>
- **Alternatives:** <what was considered and why it lost.>
- **Do not reverse:** <what a future change must not do.>
- **Owner:** <who decided.>
- **Date:** <YYYY-MM-DD>
- **Supersedes:** <link, if any.>
```

Keep entries in the order they were decided. When a decision changes, add a
new entry and mark the old one `Superseded by <link>`; do not rewrite history.

## Product

### 纯本地离线运算，不设中继与在线服务

- **Decision:** 软件全部核心计算、三维渲染与输出导出均在用户本地 Windows 机器离线运行；不搭建官方后端代理、不请求任何远程算命 API。
- **Why:** 保护用户推算隐私与单机研究稳定性，避免在线服务的可用性与合规风险。
- **Alternatives:** 云端微服务架构（否决：增加维护成本并违背单机研究定位）；仅依赖在线 Web 端（否决：维护者要求独立单机 `.exe`）。
- **Do not reverse:** 不得引入把用户输入或计算结果发送到外部服务器的默认端点，不得添加商业代理或推广中继。
- **Owner:** maintainer.
- **Date:** 2026-12-08

### 交付形态为单文件绿色便携 Windows `.exe`，配置随软件存于同级 `data/`

- **Decision:** 正式发布产物采用 **PyInstaller 打包的单文件绿色便携版 `.exe`**（无需安装向导、无控制台黑框），用户配置（观测经纬度、主题、窗口尺寸）与历史记录默认存储在 `.exe` 所在目录同级的 `data/` 文件夹下。
- **Why:** 方便用户直接放进桌面、U 盘或任意含中文与空格的目录双击使用，整包复制即可完成个人设置与数据备份迁移，不污染系统 `C:` 盘或注册表。
- **Alternatives:** Inno Setup/NSIS 安装向导（否决：增加安装与卸载步骤）；强制写死系统 `%APPDATA%`（否决：不便 U 盘便携迁移）；目录文件夹版（否决：单文件更直观易分发，若后续因体积/冷启动超 3 秒需要切换目录版需维护者审批）。
- **Do not reverse:** 不得未经审批把默认配置写入必须依赖管理员权限的系统目录，不得要求用户安装额外运行库才能启动主界面。
- **Owner:** maintainer.
- **Date:** 2026-12-08

### 仅做《易经数理秘笈》与严谨天文推算，拒绝吉凶铁口直断与无关术数

- **Decision:** 允许软件支持输入自定义经纬度、时间、数字或四柱八字，输出对应的天文黄赤道坐标、24 节气、太乙九宫落宫及 64 卦象数参考；坚决拒绝“吉凶福祸铁口直断、风水改运建议、大六壬/奇门遁甲/紫微斗数排盘”等扩展。
- **Why:** 坚守“数理与古天文实证”定位，防止软件沦为杂烩占卜工具而丧失学术严谨性。
- **Alternatives:** 仅做静态展示不允许任何个人时间输入（否决：难以服务日常研究）；开放集成各种传统术数（否决：严重偏离核心主题）。
- **Do not reverse:** 不得向主流程加入脱离数理/天文推演依据的吉凶算命断语或非本书术数模块。
- **Owner:** maintainer.
- **Date:** 2026-12-08

### A feature that cannot be undone does not ship without a way back

- **Decision:** A destructive or hard-to-reverse change (such as overwriting external Stellarium landscape files or migrating user `data/` config) needs an export, a backup, or a documented rollback before it reaches users.
- **Why:** Agents ship fast; a user cannot be asked to debug a migration that removed their data.
- **Alternatives:** "Document it in the release notes" (rejected: that is not a way back).
- **Do not reverse:** Do not remove the last way back in the same change that adds the new path.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Defaults

### The project's default never overrides a value the user set

- **Decision:** A migration, a preset or a new version may fill an unset value. It never rewrites a value the user chose (including custom observation latitude/longitude, chosen theme mode, or saved window geometry).
- **Why:** Users cannot tell a default from their own setting after the fact, and a silent override is indistinguishable from data loss.
- **Alternatives:** "Rewrite and tell them in the changelog" (rejected: it still overrides).
- **Do not reverse:** Do not add a bulk rewrite of `data/settings.json` without naming the users who set it themselves and leaving their keys intact.
- **Owner:** maintainer.
- **Date:** 2026-12-08

### A failed read means "unknown", never "empty"

- **Decision:** When a file, a parse or an astronomical calculation fails, the value is unknown. Guards fail closed; displays say "unknown" or report the exact missing field and next step; nothing is written over the unreadable source.
- **Why:** "Empty" turns a broken input or corrupted `data/settings.json` into a silent wrong result or config wipe.
- **Alternatives:** Silently resetting unreadable JSON to defaults over the broken file (rejected: destroys user's recoverable file).
- **Do not reverse:** Do not let a parser or guard silently fall back to `0` or `"empty"` when input is malformed, and backup broken config before writing if recovery is needed.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Compatibility

### 交接期 Web 原型保持对照参考，不加纯网页花哨新功能

- **Decision:** 在原生 `.exe` 功能全量对齐前，仓库既有 Web 原型（`index.html`、`pages/*.html`、`js/*.js`）继续保留作为数理计算规律与 3D 拓扑的黄金对照实现；在此过渡期间仅修复严重影响数值对照的 Bug，不再往网页端新增纯前端新功能；待原生桌面端覆盖全部能力后再由维护者决定归档或移除网页端。
- **Why:** 既保证迁移期间有随时可核对的计算与界面参照，又把有限开发力量全部集中在原生 `.exe` 重构上。
- **Alternatives:** 立即删除所有 HTML/JS 文件（否决：丢失直观对照）；无限期双端同步开发所有新特性（否决：双倍维护成本）。
- **Do not reverse:** 不得向 Web 原型追加纯前端独占新模块，也不得未获维护者指令直接删空 `index.html`/`pages/`/`js/`。
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Security and privacy

### No telemetry by default

- **Decision:** 本软件不内置任何遥测、错误自动上传或行为埋点；原生 `.exe` 必须做到彻底断网可 100% 正常使用（渲染控件与字体资源全部本地随包或使用系统本机衬线字体）。
- **Why:** 满足单机研究与纯粹离线桌面软件的零隐私泄漏承诺。
- **Do not reverse:** Do not add a network call that sends user data without updating this entry and every disclosure.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Taste

These are the decisions that keep the product recognizable. They are not style
guide rules; they are the ones a contributor would otherwise "fix".

### Interaction

- **左侧导航栏 + 右侧宽阔工作区布局**：原生桌面主窗口固定采用左侧紧凑功能导航栏 + 右侧宽阔主工作区；默认入口为“总览工作台（三栏联动：PyOpenGL 3D 浑天仪 + 太乙 81 宫阵图 + 快速推演）”，点击左侧导航可切换至各个独立功能全屏面板。
- 3D 浑天仪观察界面保持低噪沉浸：辅助视角/图层面板不长期大块遮挡星宿与地盘，支持鼠标左键 360° 轨道旋转与滚轮缩放。
- 关键参数与用户输入改动（观测经纬度、主题选择、窗口位置尺寸）即时或退出时安全保存至 `data/`，重启软件保持恢复。

### Visual

- **宋代金石官板与深邃玄青苍穹美学（支持夜观/日读一键切换）**：默认保持宋代金石美学基调——3D 天球底色锁定深玄青夜空（`#071922`），面板采用暖玉宣纸色调配赤金/古铜边框（`#b45309`）及朱砂红（赤道）、赤金/琥珀（黄道）、秘色天青（白道地平）三大坐标系标准配色；同时在设置与顶栏提供**深色夜观模式 / 浅色日读模式**一键切换。
- **科研与古籍衬线排印**：所有界面与图件采用标准学术衬线体系（英文与数字用 `Times New Roman` / `Consolas` 等规整字体，汉字用 `宋体` / `SimSun` / `Noto Serif SC`），层级优先靠留白、边框与色彩对比区分，避免刺眼高饱和渐变或滥用阴影。

### Copy

- 使用客观、严谨、平实的中文工程与数理学术表述（附必要标准英文天文术语如 Zenith、Meridian）。
- **严禁假大空词汇**：绝不在界面文案、文档或汇报中出现“颠覆”“突破局限”“宇宙真理”等夸大词汇；错误提示必须明确写出失败点及下一步操作建议。

### Things we never do

- **全仓与界面严格禁用 emoji 字符**：界面文本、标题、按钮、日志与所有代码/文档中一律不使用任何 emoji。
- **原生窗口与 3D 视图内严禁内嵌任何 Web 浏览器控件**（`QWebEngineView` 等），必须 100% 纯原生 `PySide6 + PyOpenGL` 渲染。
- 不在 3D 天球空间内悬浮大面积不透明广告牌遮挡星宿与地盘。
- 不未经验证就改动已校对的二十八宿距星与黄赤交角（`23.44°`）天文常数。

## Technical architecture

Record only the choices that constrain future work, not the whole design.

### 演进路线：从当前 Web 原型重构为 Python 3.12 与 PySide6 (Qt6) 原生 Windows `.exe` 桌面程序

- **Decision:** 本项目的最终产品形态是独立的**纯原生 Windows 桌面应用程序（`.exe`）**，技术栈正式锁定为 **`Python 3.12 + PySide6 (Qt6) + PyOpenGL + PyInstaller`**（使用 `uv` 管理虚拟环境与构建打包）。所有核心算法（模运算、节气天文解算、64 卦字典、八字推算）收敛为无 GUI 依赖的纯 Python 包，由纯原生 `PySide6` 桌面窗口与 `QOpenGLWidget` (`PyOpenGL`) 三维浑天仪直接调用，彻底脱离浏览器与 WebView。
- **Why:** 维护者明确要求彻底脱离浏览器内核实现纯原生桌面程序；选用 `PySide6 + PyOpenGL + PyInstaller` 既可获得原生 Qt 控件与 OpenGL 硬件加速渲染能力，又能与现有的 Python 数理、历法与回归测试套件无缝统一。
- **Alternatives:** 继续以网页作为最终交付形式（否决）；Electron/WebView2/QWebEngineView 套壳（否决：维护者坚决禁止桌面端内嵌 Web 引擎）；C++/C# 完全重写（否决：无法复用现有 Python 计算核心与测试链）。
- **Do not reverse:** 不得在原生桌面应用中嵌入 `QWebEngineView`/WebView，不得引入重型前端打包工具，也不得在未经维护者批准的情况下擅自改换桌面框架栈。
- **Owner:** maintainer.
- **Date:** 2026-12-08

### 仓库素材边界：保留脚本代码，忽略大体量 PDF 与杂项资料

- **Decision:** `bazi_warp.py`、`generate_taiyi_landscape.py` 与 `tools/*.py` 作为正式项目代码纳入版本管理；本地 `杂项/`、原书 OCR/PDF 转写目录及 `*.bak` 备份文件保留在 `.gitignore` 中，不提交到 GitHub 远端。
- **Why:** 保持 Git 仓库轻量、可快速克隆并可运行 CI，防止数百 MB 参考素材污染代码审查历史。
- **Alternatives:** 将本地所有学习参考 PDF 与图片全部推上 GitHub（否决：仓库膨胀且含无关大文件）。
- **Do not reverse:** 不得把 `杂项/` 或大型原书扫描件强制加入 Git 追踪。
- **Owner:** maintainer.
- **Date:** 2026-12-08

### Stellarium 联动测试边界：只验生成产物，不要求启动实机进程

- **Decision:** 针对 Stellarium 联动工具（`bazi_warp.py`、`generate_taiyi_landscape.py`）的日常开发与验收测试，只需在临时目录沙箱下验证生成的 `.ssc` 脚本格式、`landscape.ini` 参数和全景贴图文件是否完整正确，**不需要在测试时实际启动本地 Stellarium 桌面进程进行联调**。
- **Why:** Stellarium 属于第三方独立重型天文软件，实机启动和远程端口依赖过多且难以自动化复现；其接口契约是纯文本脚本与标准贴图文件，沙箱验证文件输出即已足够可靠。
- **Alternatives:** 每次回归测试都要求连接本机运行中的 Stellarium RemoteControl 端口（否决：维护者明确不需要）。
- **Do not reverse:** 不得在 CI 或常规回归验收中将“未启动 Stellarium 进程”视为阻塞项或失败原因。
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Community

### A hostile or no-value issue gets one reply, then closes

- **Decision:** Loop 1 closes an issue after one short reply when it is abuse,
  harassment or trolling with no actionable report; an ad, relay or reseller
  pitch; a duplicate; a request that contradicts a recorded decision or a
  feature the brief refuses; pure preference or no actionable content; already
  fixed and released; or answered by the docs. Declined items close as "not
  planned", fixed or answered items as "completed", and duplicates with
  GitHub's duplicate reason.
- **Why:** An issue that will not produce a change still costs a slot in the
  queue and invites argument. One reply keeps a public record of why; closing
  keeps the queue meaning "work to do". The categories are narrow and
  pre-ruled so the agent does not have to guess at a maintainer decision.
- **Alternatives:** Leave them open (rejected: the queue fills with items
  nobody will act on); close silently (rejected: the reporter learns nothing,
  and it reads as censorship); ask the maintainer each time (rejected: it is
  the same decision every time).
- **Do not reverse:** Do not close a reproducible, in-scope bug because its
  reporter was rude; do not use this path for security reports, legal notices
  or threats; do not close without a reply.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Superseded

| Decision | Superseded by | Date |
| --- | --- | --- |
| *(none yet)* | | |
