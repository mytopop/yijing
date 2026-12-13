# Yijing Mathematics & Taiyi Celestial Topology System

[简体中文](README.md) · **English**

<p align="center">
  <img src="assets/preview.png" alt="Yijing Mathematics System Screenshot" width="900" />
</p>

An offline research workbench built around Liang Zhitang's *Yijing Shuli Miji* (*Esoteric Principles of Yijing Mathematics*), translating discrete modular arithmetic, the 81-palace Taiyi Luoshu matrix, 64 hexagram topology, and ancient Chinese celestial coordinate geometry (Equatorial, Ecliptic, Horizon, Meridian, Prime Vertical, and 28 Mansions) into reproducible computation and 3D visualization.

## Native Windows Desktop Application (`v0.1.0`)

- **Standalone Portable Release:** Pure native Windows desktop application built with `Python 3.12 + PySide6-Essentials + PyOpenGL + PyInstaller` (no embedded WebView/browser engine, no console window, portable `data/` config next to the executable).
- **Download:** Grab `YijingMathematics.exe` directly from [GitHub Releases](https://github.com/mytopop/yijing/releases/tag/v0.1.0) and double-click to run.
- **Reference Web Prototype:** The zero-build HTML5 / Vanilla ES6 / Three.js r128 Web UI (`index.html`, 11 pages) remains in the repository as a mathematical cross-check baseline.
- **Hard Boundaries:** Strictly offline; zero telemetry, zero remote relays, and zero commercial divination hooks. See [`docs/project-brief.md`](docs/project-brief.md) and [`docs/decisions.md`](docs/decisions.md).

## Quick Start (Source & Packaging)

```bash
git clone https://github.com/mytopop/yijing.git
cd yijing
uv venv .venv --python 3.12
uv pip install --python .venv/Scripts/python.exe "PySide6-Essentials>=6.7,<6.10" PyOpenGL borax Pillow pyinstaller
.venv/Scripts/python.exe app/main.py
```

- Build the standalone portable `.exe` (`dist/YijingMathematics.exe`):

```bash
.venv/Scripts/python.exe tools/build_exe.py
```

- Run repository lint and full test suite (all checks):

```bash
python tools/check_repo.py --lint
python tools/check_repo.py --full
```

## Contributing & Engineering Governance

- **Architecture & Subsystems:** [`docs/subsystems/README.md`](docs/subsystems/README.md)
- **Coding Agents Entry Point:** [`AGENTS.md`](AGENTS.md) and [`LESSONS.md`](LESSONS.md)
- **Human Contributors:** Read [`CONTRIBUTING.md`](CONTRIBUTING.md) and [`docs/contributors.md`](docs/contributors.md) before opening a pull request.
- **Security Reports:** Report vulnerabilities privately via [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE)
