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

- **Decision:** 软件全部核心计算、三维渲染与外部软件（Stellarium）联动均在用户本地 Windows 机器离线运行；不搭建官方后端代理、不请求任何远程算命 API。
- **Why:** 保护用户推算隐私与本地研究稳定性，避免在线服务的可用性与合规风险。
- **Alternatives:** 云端微服务架构（否决：增加维护成本并违背单机研究定位）；仅依赖在线 Web 端（否决：用户明确要求最终交付纯单机 Windows `.exe`）。
- **Do not reverse:** 不得引入把用户输入或计算结果发送到外部服务器的默认端点，不得添加商业代理或推广中继。
- **Owner:** maintainer.
- **Date:** 2026-12-08

### A feature that cannot be undone does not ship without a way back

- **Decision:** A destructive or hard-to-reverse change (such as overwriting external Stellarium landscape files or migrating user settings) needs an export, a backup, or a documented rollback before it reaches users.
- **Why:** Agents ship fast; a user cannot be asked to debug a migration that removed their data.
- **Alternatives:** "Document it in the release notes" (rejected: that is not a way back).
- **Do not reverse:** Do not remove the last way back in the same change that adds the new path.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Defaults

### The project's default never overrides a value the user set

- **Decision:** A migration, a preset or a new version may fill an unset value. It never rewrites a value the user chose (including custom observation latitude or user-configured Stellarium files).
- **Why:** Users cannot tell a default from their own setting after the fact, and a silent override is indistinguishable from data loss.
- **Alternatives:** "Rewrite and tell them in the changelog" (rejected: it still overrides).
- **Do not reverse:** Do not add a bulk rewrite of a setting without naming the users who set it themselves and what they lose.
- **Owner:** maintainer.
- **Date:** 2026-12-08

### A failed read means "unknown", never "empty"

- **Decision:** When a file, a parse or an astronomical calculation fails, the value is unknown. Guards fail closed; displays say "unknown" or report the exact missing field; nothing is written over the unreadable source.
- **Why:** "Empty" turns a broken input or config into a silent wrong result.
- **Do not reverse:** Do not let a parser or guard silently fall back to `0` or `"empty"` when input is malformed.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Compatibility

### 现有 Web 原型的数理算法基准在原生重构完成前必须保持向后兼容

- **Decision:** 当前 Web 原型（`index.html`、`pages/*.html`、`js/*.js`）中经核对通过的模 12/81/9 运算规则、64 卦序列、24 节气黄赤经解算及 `?gong=` 等 URL 联动约定在完整迁移至原生桌面端前持续维护；向原生端迁移时必须逐一对齐相同输入输出的数值结果。
- **Why:** Web 原型已固化大量与梁致堂原著和 Stellarium 实测对齐的基准验证，是原生桌面端重构的唯一黄金对照。
- **Alternatives:** 直接废弃 Web 代码重头摸索算法（否决：极易引入隐蔽数理回归）。
- **Do not reverse:** 不得在无单元测试对照的情况下私自改动既定数学映射规律或删除原型对照规则。
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Security and privacy

### No telemetry by default

- **Decision:** 本软件不内置任何遥测、错误自动上传或行为埋点；除用户主动加载外部字体或访问本地软件端口（如 Stellarium RemoteControl）外，不主动对外发起网络连接。未来原生 `.exe` 版必须做到断网可 100% 正常使用（字体与渲染库全量本地打包）。
- **Why:** 满足单机研究与纯粹离线桌面软件的零隐私泄漏承诺。
- **Do not reverse:** Do not add a network call that sends user data without updating this entry and every disclosure.
- **Owner:** maintainer.
- **Date:** 2026-12-08

## Taste

These are the decisions that keep the product recognizable. They are not style
guide rules; they are the ones a contributor would otherwise "fix".

### Interaction

- 3D 浑天仪观察界面保持低噪沉浸：侧边抽屉在切换视角后自动隐让，不常驻大块遮挡卡片；关键操作（如退出全屏、暂停自动公转、复位视角）始终一键可达。
- 所有破坏性或覆写外部软件配置的操作必须有明确反馈，测试运行必须使用临时目录沙箱。
- 跨页/跨模块联动（如从天球仪直达《周天360°》指定宫位）保证单向参数直达、状态清晰可见。

### Visual

- **宋代金石官板与深邃玄青苍穹美学**：3D 天球底色锁定深玄青夜空（`#071922`），操作面板采用宋版宣纸暖玉色系配赤金/古铜边框（`#b45309`）与朱砂红（赤道）、赤金/琥珀（黄道）、秘色天青（白道地平）三大坐标系标准配色。
- **科研与古籍衬线排印**：所有界面与生成图件采用标准学术衬线体系（英文与数字用 `Times New Roman` / `Outfit`，汉字用 `宋体` / `Noto Serif SC`），克制使用字重，层级优先靠留白、边框与色彩对比区分，避免刺眼高饱和渐变或滥用大块阴影。

### Copy

- 使用客观、严谨、平实的中文工程与数理学术表述（附必要标准英文天文术语如 Zenith、Meridian）。
- **严禁假大空词汇**：绝不在界面文案、文档或汇报中出现“颠覆”“突破局限”“宇宙真理”等夸大词汇；错误提示明确给出出错文件或输入及下一步处理方案。

### Things we never do

- **全仓严格禁用 emoji 字符**：界面文本、标题、按钮、日志与所有代码/文档中一律不使用任何 emoji。
- 不在 3D 天球空间内悬浮大面积黑色或白色不透明广告牌遮挡星宿与地盘。
- 不未经验证就改动已校对的二十八宿距星与黄赤交角（`23.44°`）天文常数。

## Technical architecture

Record only the choices that constrain future work, not the whole design.

### 演进路线：从当前 Web 原型重构为 Python 3.12 与 PySide6 (Qt6) 原生 Windows `.exe` 桌面程序

- **Decision:** 本项目的最终产品形态是独立的**纯原生 Windows 桌面应用程序（`.exe`）**，技术栈正式锁定为 **`Python 3.12 + PySide6 (Qt6) + PyOpenGL/Qt3D + PyInstaller`**（借助 `uv` 管理环境与构建打包）。现有 `index.html`、`pages/`、`js/` 构成当前可运行的 Web 原型参考实现；随着功能重构推进，所有数理核心、八字时空反演与 3D 浑天仪界面将迁移至原生 PySide6 桌面端并最终打包单机 `.exe`。
- **Why:** 维护者需要真正脱离浏览器依赖、本地系统集成度高、体验统一的 Windows 单机软件；同时与项目已有的 `tools/*.py`、`bazi_warp.py`、`generate_taiyi_landscape.py` 以及 `tests/` 测试套件实现同一语言栈的无缝合一，大幅降低维护和打包成本。
- **Alternatives:** 继续以网页作为最终交付形式（否决）；纯 Electron 壳（否决：维护者选择彻底原生重构）；C++/C# 完全重写（否决：无法直接复用现有 Python 数理与历法代码层）。
- **Do not reverse:** 不得向仓库引入重型前端构建流（如 Webpack/Vite/React 全家桶），也不得在未经维护者重新拍板的情况下擅自改换 C++/C#/Electron 作为桌面宿主栈。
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
