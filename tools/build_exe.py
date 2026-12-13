"""使用 PyInstaller 构建绿色便携单文件 Windows .exe 桌面程序."""

from __future__ import annotations

import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent


def build_exe() -> Path:
    dist_dir = ROOT / "dist"
    build_dir = ROOT / "build"
    spec_file = ROOT / "YijingMathematics.spec"

    for p in (build_dir, spec_file):
        if p.is_dir():
            shutil.rmtree(p, ignore_errors=True)
        elif p.is_file():
            p.unlink(missing_ok=True)

    exe_target = dist_dir / "YijingMathematics.exe"
    if exe_target.exists():
        exe_target.unlink()

    cmd = [
        sys.executable,
        "-m",
        "PyInstaller",
        "--onefile",
        "--noconsole",
        "--clean",
        "--noconfirm",
        "--name",
        "YijingMathematics",
        "--paths",
        str(ROOT),
        "--distpath",
        str(dist_dir),
        "--workpath",
        str(build_dir),
        "--specpath",
        str(build_dir),
        "--hidden-import",
        "generate_taiyi_landscape",
        "--hidden-import",
        "bazi_warp",
        "--hidden-import",
        "borax.calendars.lunardate",
        "--hidden-import",
        "OpenGL.platform.win32",
        "--collect-submodules",
        "OpenGL.platform",
        "--collect-submodules",
        "OpenGL.arrays",
        "--exclude-module",
        "PySide6.QtWebEngineCore",
        "--exclude-module",
        "PySide6.QtWebEngineWidgets",
        "--exclude-module",
        "PySide6.QtWebEngineQuick",
        "--exclude-module",
        "PySide6.QtWebChannel",
        "--exclude-module",
        "PySide6.QtPdf",
        "--exclude-module",
        "PySide6.QtMultimedia",
        "--exclude-module",
        "matplotlib",
        "--exclude-module",
        "tkinter",
        "--exclude-module",
        "opengl32sw",
        str(ROOT / "app" / "main.py"),
    ]

    print("[build] Running PyInstaller single-file build...")
    res = subprocess.run(cmd, cwd=str(ROOT))
    if res.returncode != 0 or not exe_target.exists():
        raise RuntimeError(f"PyInstaller build failed with exit code {res.returncode}")

    size_mb = exe_target.stat().st_size / (1024.0 * 1024.0)
    print(f"[build] Success: {exe_target} ({size_mb:.2f} MB)")
    return exe_target


if __name__ == "__main__":
    build_exe()
