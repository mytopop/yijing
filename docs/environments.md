# Environments and reproduction

An agent that cannot run the failing surface will "fix" the wrong thing and
report success. This page is where the real environments are listed and how to
use them without damaging a user's machine.

## Why this exists

- **A compile is not a test.** A cross-build does not even compile the tests
  on some toolchains.
- **A cross-build is not a run on that platform.** File locking, path
  separators, symlinks, line endings, time zones and case sensitivity all
  differ, and the bug is usually in one of them.
- **A unit test is not the user's case.** The reporter's version, data,
  client and OS are the reproduction.
- **A test on the wrong toolchain is a different test.** CI's language version
  is the one that counts; reproduce there before calling a failure "the same
  on main".

## The matrix

One row per platform and surface this project ships or actively verifies. "Yes"
means an agent can run it today, not that it should be possible.

| Platform | Version | GUI | TUI | CLI | Service/API | How the agent reaches it |
| --- | --- | --- | --- | --- | --- | --- |
| Windows | 11 | yes (原生 `PySide6/PyOpenGL` 桌面与单文件 `.exe`；旧 Web 原型可通过本地浏览器对照) | no | yes (`Python 3.12` / `uv` / `Node 24`) | no (仅校验本地生成的文件产物) | 本机命令执行 (`pwsh`)、无头 `QT_QPA_PLATFORM=offscreen`、实机 `.exe` 启动验证及中文路径测试 |
| Linux (CI) | Ubuntu 24.04 (GitHub Actions) | headless only (`offscreen` Qt/单元测试) | no | yes (`Python 3.12` / `Node 24`) | no | GitHub Actions runner (`ci.yml`) |
| Windows (CI) | Windows Server (GitHub Actions) | headless + `.exe` 编译打包 (`PyInstaller`) | no | yes (`Python 3.12` / `Node 24`) | no | GitHub Actions runner (`ci.yml` / `release.yml`) |

macOS、Linux 桌面打包或移动端不在支持矩阵内，相关未验证平台须明确声明，不承诺修复。

## Windows `.exe` 硬验收门禁 (Release Gate)

针对单文件绿色便携版 `.exe` 的任何打包或 UI 改动，合并与发布前在 `local-win11` 必须满足以下硬指标（不满足任一项即为失败）：

1. **冷启动速度**：双击 `.exe` 后 **3 秒以内**主窗口完整渲染显示。
2. **无黑框控制台**：打包采用 `--noconsole` / `--windowed`，双击启动绝不闪现 Windows CMD 黑框。
3. **中文与空格路径兼容**：将单文件 `.exe` 复制到含中文及空格的临时路径（例如 `%TEMP%\易经数理 测试目录\`）下双击启动，所有资源加载、3D 浑天仪渲染与同级 `data/` 读写均正常无报错。
4. **3D OpenGL 零异常**：`PyOpenGL` / `QOpenGLWidget` 上下文初始化与旋转缩放无 shader/GL 错误弹窗或黑屏。
5. **配置严格收口于同级 `data/`**：用户修改的经纬度、主题模式与历史记录写入 `.exe` 所在目录同级的 `data/` 子目录，不静默污染注册表或宿主机真实配置。
6. **无残留干净退出**：关闭主窗口后进程在系统任务列表中彻底退出，无后台残留进程或占用文件锁。

## Sandbox rules

Every run that touches configuration, portable `data/`, Stellarium landscape output or user data uses a
temporary home/folder, never the real one:

- Set `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, `TMP`, `TEMP` to a fresh temporary directory, and override any portable `YIJING_DATA_DIR` / working directory to a temporary directory before running tests.
- Pin package caches (`UV_CACHE_DIR` / `PIP_CACHE_DIR`) when testing packaging or fresh virtualenvs.
- Never point test runs at the user's real desktop (`D:\桌面`) or real `%APPDATA%\Stellarium` directory.
- At the end: stop every `.exe`, GUI window or local HTTP server started during the run, delete the temporary folder, and verify no process or port remains open.

A test that breaks a shared file restores the exact bytes it read, and its
cleanup checks the write.

## Credentials and real accounts

This project runs locally offline with no user accounts or cloud keys. Testing does not require launching a live Stellarium desktop process; verify the generated `.ssc` / `landscape.ini` / `.png` artifacts inside a sandboxed temporary directory instead. Never print private host paths outside the repo into a log, commit, issue or chat.

## Reproducing a report

1. Read the whole thread, to its last comment. A report can be withdrawn,
   superseded or put on hold in the middle.
2. Take the exact version (`.exe` Release 版本号或 commit SHA), Windows 版本, 页面/功能模块, and numeric/bazi/date input from the report. If something is missing, ask one question.
3. Rebuild the same fixture from the reporter's literal bytes or exact numbers (including testing inside a Chinese-character folder path if the reporter ran it there).
4. Reproduce the user's goal, not a step on the way: launch the real `.exe` or native GUI window, click the actual control, verify the output or `data/` file.
5. Write down the command, the output and the version. That record goes in the commit body.
6. Fix, then run the same reproduction again, plus the neighboring cases (all sibling pages/modules and both night/day themes).
7. If you cannot reproduce, say so and list what you tried. Do not close the issue as "cannot reproduce" without the maintainer's agreement.

## Platform differences to check

Check the ones the change touches (especially for PyInstaller single-file Windows `.exe`):

| Area | What differs |
| --- | --- |
| Paths & `_MEIPASS` | 单文件 `.exe` 解压的只读资源在 `sys._MEIPASS` 内，而可写用户配置与记录在 `Path(sys.executable).parent / "data"`；中文及空格路径必须用 `pathlib.Path` + UTF-8 处理 |
| Encoding | Windows GBK vs UTF-8（读写 `data/settings.json`、`.ini`、`.ssc`、`.csv` 必须显式传 `encoding="utf-8"`） |
| Locking | Windows 下单文件临时解压目录与正在占用的 `data/` 文件不可并发写死或遗留锁 |
| OpenGL Drivers | Windows 不同显卡 / 远程桌面 / 虚拟机下的 OpenGL 2.1 / 3.3 Core Profile 兼容性与 DPI 高分屏缩放（`devicePixelRatio`） |
| Time | 节气与八字推算不隐式依赖系统时区；测试显式指定或隔离时区 (`Asia/Shanghai` / `UTC`) |
| Process | `--noconsole` 下不可依赖 `sys.stdout`/`sys.stderr` 存在而不判空（防止 `AttributeError: 'NoneType' object has no attribute 'write'` 导致闪退） |

## Time and tests

- Never rely on the runner's system local time zone in astronomical or bazi tests; pass explicit timezone (`UTC` or `Asia/Shanghai`) and assert exact outputs.
- Wait for the actual Qt widget/render state (`QTest.qWaitForWindowExposed` or explicit signal/flag); never wait an arbitrary fixed sleep duration where avoidable.

## Run it the way CI does

Before calling a CI failure "the same on main":

- Use CI's Python/Node versions (`Python 3.12`, `Node 24`).
- Fetch `origin/main` and run `python tools/check_repo.py --lint` and `python tools/check_repo.py --full` at that commit.
- Check whether a headful Windows OpenGL/.exe check was skipped in headless CI and run it locally on Windows 11 before reporting GUI fixes as verified.

## Local machine registry

| Name | Platform | Purpose | Access | Reset |
| --- | --- | --- | --- | --- |
| `local-win11` | Windows 11 | 主开发机、原生 `PySide6/PyOpenGL` 桌面实测、中文路径单文件 `.exe` 启动验收与沙箱回归 | 本机工作区（临时目录隔离） | 关闭测试窗口/进程、清理临时目录与测试端口 |
| `github-ubuntu` | Ubuntu 24.04 | PR 与 push 后的自动 Lint、单元测试与文档链接审计 | GitHub Actions | 每次任务独立无状态容器 |
| `github-windows` | Windows Server | PR 与 push 后的自动 Lint/测试，以及发版 Tag 触发 `PyInstaller` 单文件 `.exe` 编译发布 | GitHub Actions | 每次任务独立无状态容器 |

One full suite runs on `local-win11` at a time. Avoid running multiple parallel local servers or `.exe` packing jobs at once.
