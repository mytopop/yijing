# 原生 Windows 桌面应用子系统 (Native Desktop App)

## 职责与边界

基于 `Python 3.12 + PySide6-Essentials (Qt6) + PyOpenGL + PyInstaller` 构建完全脱离浏览器与 WebView 的纯原生 Windows 桌面应用（`.exe`）：

- **离线零遥测**：全部数理、古天文与八字导出均在本地运行，不连接任何在线服务或代理。
- **绿色便携存储**：用户配置、自定义观测经纬度、日读/夜观主题与历史记录默认存放于 `.exe` 同级 `data/settings.json`（测试沙箱可通过环境变量 `YIJING_DATA_DIR` 重定向）。
- **损坏保护**：读取失败或 JSON 损坏时判定为 `unknown`，先备份至 `settings.corrupt.<timestamp>.json` 并保持原文件不被静默覆写。
- **绝对纯原生约束**：严禁在桌面端引入 `QWebEngineView`、`QtWebEngine` 或任何内嵌浏览器控件。

## 真源映射

| 模块 | 职责 | 源码路径 |
| --- | --- | --- |
| 应用入口与异常保护 | `--noconsole` 防空流、OpenGL 上下文属性设置、`crash.log` 捕获 | [`app/main.py`](../../app/main.py) |
| 便携配置与沙箱路径 | `data/settings.json` 读写、不覆盖用户已设值、损坏备份 | [`app/core/config.py`](../../app/core/config.py) |
| 离散数理核心 | 模 12 落宫、众和归九、太乙 81 宫矩阵、周天 360° 大表、12 步流水线及 CSV/Markdown 报告导出 | [`app/core/math_engine.py`](../../app/core/math_engine.py) |
| 古天文求解与字典 | 黄赤交角 23.44° 求解、24 节气、28 宿、64 卦全典 | [`app/core/astronomy.py`](../../app/core/astronomy.py) |
| 八字与导出桥接 | 四柱反查、`bazi_warp.ssc` 及 `taiyi_spherical.png` 指定目录导出 | [`app/core/bazi_bridge.py`](../../app/core/bazi_bridge.py) |
| 主窗口与双主题 | 左侧导航栏、懒加载工作区、宋代金石日读 / 深玄青夜观切换 | [`app/ui/main_window.py`](../../app/ui/main_window.py) |
| 三维浑天仪画布 | 原生 `QOpenGLWidget` + `PyOpenGL` 三环、子午卯酉、28 宿与太阳联动 | [`app/ui/celestial_gl.py`](../../app/ui/celestial_gl.py) |
| 五大功能页面 | 总览、全屏 3D、太乙 81 宫与 360 大表、12 步星图、八字导出与设置 | [`app/ui/pages.py`](../../app/ui/pages.py) |
| 单文件打包脚本 | PyInstaller `--onefile --noconsole` 打包与精简排除 | [`tools/build_exe.py`](../../tools/build_exe.py) |

## 验证命令

```bash
python tools/check_repo.py --full
python tools/check_repo.py --build-check
python tools/build_exe.py
```
