# Language addendum: Python (验算工具、Stellarium 联动与目标桌面端内核)

An addendum adds the rules that only make sense for one language or toolchain.
It does not replace [`../code-standards.md`](../code-standards.md); it says how
those rules are satisfied here. A reviewer reads the base standards first, then
this page.

## Toolchain

- Language version: `Python 3.12` (CI 使用 `3.12`, 本机推荐通过 `uv` 隔离虚拟环境管理).
- Environment and dependency tool: `uv` (`uv venv` / `uv run` / `uv pip`), 避免污染全局环境.
- Optional runtime libraries: `borax` (八字/农历干支推算，缺失时优雅报错并提示安装指令，不可静默返回假日期)、`Pillow` / `matplotlib` (图件与全景贴图生成).
- Target desktop stack (已拍板): `PySide6 (Qt6)` + `PyOpenGL/Qt3D` + `PyInstaller` 打包单机 Windows `.exe`.

## Format and static analysis

- Syntax and static check command: `python tools/check_repo.py --lint` (执行全仓 `.py` 编译检查 `py_compile`、JS 语法检查、链接与禁止字符检查).
- Files excluded from checks: `.venv/`, `scratch/`, `杂项/`, `*.bak` 等忽略目录及未追踪大文件.
- Encoding discipline: 所有文本文件与外部配置文件（`.ini`/`.json`/`.md`/`.csv`）读写必须显式传入 `encoding="utf-8"`；严禁依赖 Windows 默认 GBK 代码页.

## Tests

- Fast test command: `python -m unittest discover -s tests -p "test_*.py" -v`.
- Full suite command: `python tools/check_repo.py --full`.
- How a single test is run: `python -m unittest tests.<module>.<TestCase>.<test_method> -v`.
- How tests get a temporary home: 临时目录隔离 `HOME`/`USERPROFILE`/`APPDATA`/`LOCALAPPDATA`/`TMP`/`TEMP` 环境变量，绝不读写真实用户目录或 Stellarium 配置.
- Sandbox rule for Stellarium/file-writing scripts: 任何会写入 `%APPDATA%` 或生成 `.png`/`.ini` 的测试必须使用 `tempfile.TemporaryDirectory()` 重定向环境变量后再调用被测逻辑，并在退出前清理临时目录.

## Platform differences (Windows 11 vs CI Linux)

- File paths: 必须使用 `os.path.join` 或 `pathlib.Path`，妥善处理含空格或中文字符的绝对路径（如 `E:\文档\我的文档\...` 或便携 `.exe` 所在目录 `%TEMP%\测试 目录\`）.
- Native packaging readiness (PyInstaller 单文件规范):
  - 只读内置资源（图标、字体、静态数据）通过 `getattr(sys, "_MEIPASS", BASE_DIR)` 定位；
  - 可写用户配置与历史记录一律写入便携目录：`Path(sys.executable).parent / "data"`（源码运行时为项目根 `data/`，测试时允许通过 `YIJING_DATA_DIR` 覆盖为临时目录）；
  - 打包必须使用 `--noconsole`，代码内对标准输入输出流的操作须防御 `sys.stdout is None`（避免无控制台窗口模式下打印报错闪退）.
- Time zones: 节气与干支计算不得隐式依赖运行宿主系统的本地时区；测试必须注入或固定时区（如 `Asia/Shanghai` 或 `UTC`）.

## Dependencies

- 标准库能直接解决的功能（模运算、球面三角函数 `math`、JSON、正则、文件遍历）不得随意引入第三方重型依赖.
- 新增任何必需第三方库时，必须在报错信息中清晰给出缺包提示，并在 [`pyproject.toml`](../../pyproject.toml) 及本页注明用途：
  - `PySide6-Essentials>=6.7,<6.10`：原生 Qt6 桌面窗口、表格与 `QOpenGLWidget` 容器（剔除 WebEngine，确保纯原生且兼容 Windows 运行库）.
  - `PyOpenGL>=3.1.7`：3D 浑天仪天球坐标系 OpenGL 管线渲染（配合 `AA_UseDesktopOpenGL` 使用系统驱动上下文）.
  - `borax>=3.5.0`：中国传统农历、干支与节气历算支持（八字反查核心依赖）.
  - `Pillow>=10.0.0`：生成 `4096x2048` 太乙九宫全天球地景全景贴图.
  - `pyinstaller>=6.10.0`（构建依赖）：执行 `python tools/build_exe.py` 打包绿色单文件 `dist/YijingMathematics.exe`.
- 环境搭建参考（优先使用 `uv` 与 CERNET 镜像）：
  ```bash
  uv venv .venv --python 3.12
  uv pip install --python .venv/Scripts/python.exe --index-url https://mirrors.cernet.edu.cn/pypi/web/simple "PySide6-Essentials>=6.7,<6.10" PyOpenGL borax Pillow pyinstaller
  ```
