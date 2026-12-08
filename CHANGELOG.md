# Changelog

What a user of 易经数理秘笈 (Yijing Mathematics) sees change. One entry per
version, newest first. The base framework's own changes are recorded in
[`docs/BASE-CHANGELOG.md`](docs/BASE-CHANGELOG.md), not here.

Internal refactors, test-only changes and dependency bumps with no user-visible
effect get no line. The entry is written in the same commit that bumps the
version, before the tag; [`docs/release.md`](docs/release.md) is the gate.

## Unreleased

- 完成 3D 浑天立体天球仪古天文四大圈（子午圈、卯酉圈、天顶天底垂线）与 24 节气实时天象/卦气双轨解算。
- 纳入 `bazi_warp.py`、`generate_taiyi_landscape.py` 与自动化回归测试/CI 基线，启动向纯原生 Windows `.exe` 桌面程序重构准备。
