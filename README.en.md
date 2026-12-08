# Yijing Mathematics & Taiyi Celestial Topology System

[简体中文](README.md) · **English**

<p align="center">
  <img src="assets/preview.png" alt="Yijing Mathematics System Screenshot" width="900" />
</p>

An offline research workbench built around Liang Zhitang's *Yijing Shuli Miji* (*Esoteric Principles of Yijing Mathematics*), translating discrete modular arithmetic, the 81-palace Taiyi Luoshu matrix, 64 hexagram topology, and ancient Chinese celestial coordinate geometry (Equatorial, Ecliptic, Horizon, Meridian, Prime Vertical, and 28 Mansions) into reproducible computation and 3D visualization.

## Roadmap toward Native Windows Desktop (.exe)

- **Current runnable prototype:** Zero-build HTML5 / Vanilla ES6 / Three.js r128 Web UI (11 interactive pages) paired with Python 3.12 verification and Stellarium integration scripts (`bazi_warp.py`, `generate_taiyi_landscape.py`, `tools/`).
- **Target product form:** A standalone, purely offline native Windows desktop application (`.exe`) refactored from the verified mathematical core and astronomical coordinate specifications.
- **Hard boundaries:** Strictly offline; zero telemetry, zero remote relays, and zero commercial divination/ad hooks. See [`docs/project-brief.md`](docs/project-brief.md) and [`docs/decisions.md`](docs/decisions.md).

## Quick Start (Current Prototype & Checks)

```bash
git clone https://github.com/mytopop/yijing.git
cd yijing
```

- Open `index.html` directly in a modern browser (or serve locally via `python -m http.server 8099`).
- Run repository checks and regression tests:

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
