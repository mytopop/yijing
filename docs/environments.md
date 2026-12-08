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
| Windows | 11 | yes (Web/WebView2 浏览器原型；目标原生桌面 .exe) | no | yes (`Python 3.12` / `Node 24`) | local Stellarium HTTP API (可选离线联调) | 本机命令执行 (`pwsh`) + 本地 HTTP 静态服务 + 浏览器子代理 |
| Linux (CI) | Ubuntu 24.04 (GitHub Actions) | headless only | no | yes (`Python 3.12` / `Node 24`) | no | GitHub Actions runner (`ci.yml`) |

A surface with no environment (macOS 桌面端或尚未落地的原生 `.exe` 安装包阶段) is a surface where a fix is "not verified", and the record says exactly that.

## Sandbox rules

Every run that touches configuration, Stellarium landscape output or user data uses a
temporary home, never the real one:

- Set the home and app data directories to a fresh temporary directory:
  `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, `TMP`, `TEMP` 全部指向本次测试新建的临时目录（参见 `generate_taiyi_landscape.py` 默认读写 `%APPDATA%\Stellarium` 的行为）。
- Pin package caches (`UV_CACHE_DIR` / `PIP_CACHE_DIR`) so a test cannot write into a shared cache another run uses.
- Copy any needed config or fixture into the sandbox; never point the tool under test at the user's live `APPDATA\Stellarium` or desktop directory.
- At the end: stop every local HTTP server or process the run started, delete the temporary directory, and check that nothing is still holding the test port (e.g. `8099`).

A test that breaks a shared file restores the exact bytes it read, and its
cleanup checks the write. A cleanup that goes through the code under test
inherits that code's guards, so it can silently fail.

## Credentials and real accounts

This project runs locally offline with no user accounts or cloud keys. Where external
local apps (such as Stellarium's local HTTP RemoteControl plugin) are exercised:

- Never print private host paths outside the repo or personal credentials into a log, a commit, an issue or a chat.
- If Stellarium is not running on the test machine, mark live Stellarium sync checks as **not run** rather than mocking them as real passes.

## Reproducing a report

1. Read the whole thread, to its last comment. A report can be withdrawn,
   superseded or put on hold in the middle.
2. Take the exact version (commit SHA or `.exe` release version), platform,
   page/screen name, and numeric/bazi input from the report. If something is
   missing, ask one question.
3. Rebuild the same fixture from the reporter's literal bytes or exact numbers.
   Screenshots, console errors and input strings are evidence.
4. Reproduce the user's goal, not a step on the way: the page/dialog they
   opened, the exact number/date/term they entered, the output they observed.
5. Write down the command, the output and the version. That record goes in the
   commit body.
6. Fix, then run the same reproduction again, plus the neighboring cases (all
   sibling pages/modules) the fix could have changed.
7. If you cannot reproduce, say so and list what you tried. Do not close the
   issue as "cannot reproduce" without the maintainer's agreement.

## Platform differences to check

Check the ones the change touches (especially as Windows `.exe` packaging evolves):

| Area | What differs |
| --- | --- |
| Paths | Windows 反斜杠、中文路径（如 `E:\文档\我的文档\...`）、大小写不敏感、打包后的 `_MEIPASS` 资源定位 |
| Encoding | Windows GBK vs UTF-8（子进程输出与 `.ini`/`.csv` 文件读写必须显式 `encoding="utf-8"`）、CRLF vs LF |
| Locking | Windows 下已打开或占用的文件无法被覆写或删除 |
| Time | 节气与八字推算中的本地时区 (`Asia/Shanghai` vs CI runner 的 `UTC`) |
| Process | 后台启动的 HTTP 服务或子进程在测试结束后必须彻底回收 |
| GUI | Three.js / WebGL 在无头渲染与本机 Windows 显卡驱动上的表现差异；HiDPI 缩放下字体清晰度 |

## Time and tests

- Never rely on the runner's system local time zone in astronomical or bazi tests; pass explicit timezone (`UTC` or `Asia/Shanghai`) and assert exact outputs.
- Wait for the actual DOM/render state (such as canvas presence and console zero-error state); never wait an arbitrary fixed sleep duration where avoidable.

## Run it the way CI does

Before calling a CI failure "the same on main":

- Use CI's Python/Node versions (`Python 3.12`, `Node 24`).
- Fetch `origin/main` and run `python tools/check_repo.py --lint` and `python tools/check_repo.py --full` at that commit.
- Check whether a browser-based GUI check was skipped in headless CI and run it locally on Windows 11 before reporting GUI fixes as verified.

## Local machine registry

| Name | Platform | Purpose | Access | Reset |
| --- | --- | --- | --- | --- |
| `local-win11` | Windows 11 | 主开发机、浏览器 WebGL/3D 实测、Stellarium 实机联调与后续 `.exe` 打包 | 本机工作区（沙箱临时目录隔离） | 清理临时目录并确认测试端口关闭 |
| `github-ubuntu` | Ubuntu 24.04 | PR 与 push 后的自动 Lint、单元测试与文档链接审计 | GitHub Actions | 每次任务独立无状态容器 |

One full suite runs on `local-win11` at a time. Avoid running multiple parallel local servers on the same port (`8099`) across concurrent sessions.
