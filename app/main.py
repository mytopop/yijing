"""易经数理秘笈原生桌面应用单文件入口."""

from __future__ import annotations

from datetime import datetime
import io
from pathlib import Path
import sys
import traceback

# 确保源码直接运行 `python app/main.py` 时项目根在 sys.path
_ROOT = Path(__file__).resolve().parent.parent
if str(_ROOT) not in sys.path:
    sys.path.insert(0, str(_ROOT))

# 防御 PyInstaller --noconsole 下标准流为 None 导致打印异常
if sys.stdout is None:
    sys.stdout = io.StringIO()
if sys.stderr is None:
    sys.stderr = io.StringIO()

from PySide6.QtCore import Qt
from PySide6.QtGui import QSurfaceFormat
from PySide6.QtWidgets import QApplication, QMessageBox

from app.core.config import get_data_dir
from app.ui.main_window import YijingMainWindow


def _configure_opengl_format() -> None:
    # PyOpenGL 绑定系统 opengl32.dll，必须配合 AA_UseDesktopOpenGL 确保上下文同源无失配
    QApplication.setAttribute(Qt.ApplicationAttribute.AA_UseDesktopOpenGL)
    fmt = QSurfaceFormat()
    fmt.setDepthBufferSize(24)
    fmt.setProfile(QSurfaceFormat.OpenGLContextProfile.CompatibilityProfile)
    QSurfaceFormat.setDefaultFormat(fmt)


def _install_crash_handler() -> None:
    def _handle_exception(exc_type: type[BaseException], exc_val: BaseException, exc_tb: Any) -> None:
        trace = "".join(traceback.format_exception(exc_type, exc_val, exc_tb))
        log_path = get_data_dir() / "crash.log"
        try:
            log_path.parent.mkdir(parents=True, exist_ok=True)
            with log_path.open("a", encoding="utf-8") as fh:
                fh.write(f"\n=== {datetime.now().isoformat()} ===\n{trace}\n")
        except OSError:
            pass
        if QApplication.instance() is not None:
            QMessageBox.critical(
                None,
                "程序运行时错误",
                f"应用遇到未处理异常:\n{exc_val}\n\n错误堆栈已写入: {log_path}\n请检查显卡 OpenGL 驱动或配置权限后重试。",
            )

    sys.excepthook = _handle_exception


def main() -> int:
    _configure_opengl_format()
    app = QApplication(sys.argv)
    app.setApplicationName("YijingMathematics")
    _install_crash_handler()
    win = YijingMainWindow()
    win.show()
    return app.exec()


if __name__ == "__main__":
    raise SystemExit(main())
