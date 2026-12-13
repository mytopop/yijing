# Changelog

What a user of 易经数理秘笈 (Yijing Mathematics) sees change. One entry per
version, newest first. The base framework's own changes are recorded in
[`docs/BASE-CHANGELOG.md`](docs/BASE-CHANGELOG.md), not here.

Internal refactors, test-only changes and dependency bumps with no user-visible
effect get no line. The entry is written in the same commit that bumps the
version, before the tag; [`docs/release.md`](docs/release.md) is the gate.

## Unreleased

- 持续完善高阶古天文星图互动细节与打包体积/冷启动性能优化。

## v0.1.1 (2026-12-13)

- 新增“12步数理推演”页面一键导出 UTF-8 CSV 表格（含 Excel 中文兼容 BOM）与完整 Markdown 推演报告功能，写入用户自选目录（Fixes #2）。

## v0.1.0 (2026-12-13)

- 正式推出纯原生 Windows 绿色单文件桌面程序 `YijingMathematics.exe`（基于 Python 3.12 + PySide6-Essentials + PyOpenGL，无浏览器/WebView 内核、无控制台黑框、同级 `data/` 便携存储）。
- 上线左侧紧凑导航 + 右侧五大原生工作区：总览工作台（三栏联动）、三维浑天仪全景观测、太乙 81 宫阵图（1~10 矩跃迁）与周天 360 度气数大表、任意正整数 12 步数理推演星图流水线、四柱八字反查与 Stellarium 脚本/地景指定目录导出。
- 支持宋代金石暖玉（日读）与深玄青（夜观）双主题一键切换、自定义观测经纬度持久化，以及损坏配置文件自动备份与防静默覆盖保护。
- 保留既有 Web 静态原型作为数理与天球计算黄金对照，并纳入 `bazi_warp.py` 与 `generate_taiyi_landscape.py` 沙箱化测试及双平台 CI 门禁。
