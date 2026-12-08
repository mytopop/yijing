# Notes for coding agents

This file is a **routing table**. It holds no rules of its own except the
invariants at the bottom. Before doing a kind of work, read the document
that owns it.

## Read before you act

| Before you… | Read |
| --- | --- |
| Change any code | [`LESSONS.md`](LESSONS.md), then [`docs/code-standards.md`](docs/code-standards.md) |
| Land a change you wrote (agent work) | [`docs/loops/README.md`](docs/loops/README.md#how-agent-changes-land) — direct push, no PR |
| Change a documented subsystem | [`docs/subsystems/README.md`](docs/subsystems/README.md), then the subsystem's page |
| Review, close or merge a community PR | [`docs/contributors.md`](docs/contributors.md) — the harm check comes first |
| Tag or release | [`docs/release.md`](docs/release.md) and acceptance criteria in the code standards |
| Choose a default, a behavior, a layout or a dependency | [`docs/decisions.md`](docs/decisions.md) and [`docs/project-brief.md`](docs/project-brief.md) |
| Reproduce a user's report | [`docs/environments.md`](docs/environments.md) |
| Open or run an autonomous loop | [`docs/loops/README.md`](docs/loops/README.md) |
| Record a lesson, promote a rule, or run the nightly review | [`LESSONS.md`](LESSONS.md) |

## What this repository is

易经数理秘笈 (Yijing Mathematics) is written, reviewed, merged and released by agents,
with a human maintainer keeping direction, taste and the gates listed in
[`docs/decisions.md`](docs/decisions.md). The project's purpose and non-goals
are in [`docs/project-brief.md`](docs/project-brief.md). Agent work lands
directly on `main` after the checks; pull requests are the community
contributors' entrance.

The build, test and release commands are in
[`docs/bootstrap.md`](docs/bootstrap.md); do not guess them.

## Hard invariants

These override convenience. A change that breaks one is not merged, no matter
how green it looks.

1. **Read `LESSONS.md` before changing code.** Every lesson there was paid for
   by a real regression. If a rule applies, say in the commit body (or in the
   pull request, for community work) which one and how the change satisfies it.
2. **"Fixed" means reproduced and verified on the reporter's surface.** Their
   OS, their build, their client, their data. Not a nearby case, not a unit
   test alone.
3. **A check that was not run is listed as not run.** Never omitted, never
   described as passing.
4. **A fix reaches every sibling of the bug.** Search for the same pattern
   across the repository before shipping.
5. **Agent work lands directly on `main`; pull requests are for community contributors.**
   Before the push, rebase on current `origin/main`, run
   `python tools/check_repo.py --lint` and `python tools/check_repo.py --full`,
   and check `git show --stat HEAD` lists your files and only yours. After the
   push, watch CI on that commit; a red commit is fixed forward in a new
   commit, never by force-push. An agent does not open a PR for its own work.
6. **A community PR merges only at the head that was reviewed.** Name the
   reviewed commit and what was run in the merge record. Use
   `gh pr merge --squash --match-head-commit <sha>`.
7. **A tag waits for a green full CI run on that commit.** A run cancelled by
   a later push is not a pass.
8. **Deliberate decisions are not reversed.** If it is written in
   `docs/decisions.md` or was asked for by the maintainer, a drive-by PR does
   not change it.
9. **A community PR gets the harm check before any quality review.** A hit
   stops the review until the maintainer clears it.
10. **Never expose, copy or transmit a credential.** No new network address, no
    upload, no telemetry, no credential file access outside the goal.
11. **When a lesson has been seen on three separate days, promote it.** Move
    it into `docs/code-standards.md` in the same nightly review, and leave a
    link in `LESSONS.md`.

## Project-specific facts

Keep this section short and factual: the names and paths an agent must know
that are not derivable from the tree. Everything longer belongs in a
subsystem page.

- Primary language and toolchain: 目标桌面栈已锁定 `Python 3.12 (uv) + PySide6 (Qt6) + PyOpenGL/Qt3D + PyInstaller` 打包 `.exe`；当前可运行原型为 `HTML5 / Vanilla ES6 JS / Three.js r128` + 离线 Python 工具链
- Supported platforms: Windows 11 (目标 `.exe` 交付平台与主实测环境)
- User-facing surfaces: 当前为本地 Web UI（11 个交互页面，双击 `index.html` 或本地 HTTP 服务运行）；最终目标为独立纯原生 Windows 桌面 GUI (`.exe`) 与辅助 Python CLI（`tools/`、`bazi_warp.py`、`generate_taiyi_landscape.py`）
- Repository layout entry points: `index.html`, `pages/`, `js/`, `css/`, `tools/`, `tests/`, `bazi_warp.py`, `generate_taiyi_landscape.py`, `docs/`
- Community channels: GitHub Issues 与 GitHub Discussions (`mytopop/yijing`)
