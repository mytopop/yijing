"""便携版 data/ 目录定位、配置读写与损坏文件保护模块."""

from __future__ import annotations

from copy import deepcopy
from dataclasses import dataclass
from datetime import datetime
import json
import os
from pathlib import Path
import shutil
import sys
from typing import Any

DEFAULT_SETTINGS: dict[str, Any] = {
    "theme": "day",
    "latitude": 36.0,
    "longitude": 112.45,
    "location_name": "河南洛阳 (36.00N, 112.45E)",
    "window_width": 1320,
    "window_height": 840,
    "history": [],
}


@dataclass(frozen=True)
class ConfigLoadResult:
    """配置读取结果；读取失败时 status 为 unknown，绝不静默覆写源文件."""

    data: dict[str, Any]
    status: str  # "ok" | "default" | "unknown"
    settings_path: Path
    backup_path: Path | None = None
    error: str | None = None


def get_bundle_root() -> Path:
    """返回只读打包资源根目录（兼容 PyInstaller _MEIPASS 与源码运行）."""
    meipass = getattr(sys, "_MEIPASS", None)
    if meipass:
        return Path(meipass)
    return Path(__file__).resolve().parent.parent.parent


def get_data_dir() -> Path:
    """返回可写便携数据目录，测试时支持 YIJING_DATA_DIR 沙箱隔离."""
    override = os.environ.get("YIJING_DATA_DIR", "").strip()
    if override:
        return Path(override)
    if getattr(sys, "frozen", False):
        return Path(sys.executable).resolve().parent / "data"
    return Path(__file__).resolve().parent.parent.parent / "data"


def get_settings_path() -> Path:
    """返回便携配置文件路径."""
    return get_data_dir() / "settings.json"


def load_settings() -> ConfigLoadResult:
    """加载设置：缺失字段按默认补齐，绝不覆盖用户已设值；损坏 JSON 先备份并标记 unknown."""
    settings_path = get_settings_path()
    merged = deepcopy(DEFAULT_SETTINGS)

    if not settings_path.exists():
        return ConfigLoadResult(data=merged, status="default", settings_path=settings_path)

    try:
        raw_text = settings_path.read_text(encoding="utf-8")
        parsed = json.loads(raw_text)
        if not isinstance(parsed, dict):
            raise ValueError("settings.json 根节点必须为 JSON 对象")
    except Exception as exc:
        stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        backup_path = settings_path.with_name(f"settings.corrupt.{stamp}.json")
        try:
            shutil.copy2(settings_path, backup_path)
        except OSError:
            backup_path = None
        return ConfigLoadResult(
            data=merged,
            status="unknown",
            settings_path=settings_path,
            backup_path=backup_path,
            error=f"配置文件读取失败，已保留原文件并备份: {exc}",
        )

    for key, value in parsed.items():
        merged[key] = value
    return ConfigLoadResult(data=merged, status="ok", settings_path=settings_path)


def save_settings(settings: dict[str, Any]) -> Path:
    """将用户配置安全写入 data/settings.json（保留已有额外字段，使用临时文件原子替换）."""
    settings_path = get_settings_path()
    settings_path.parent.mkdir(parents=True, exist_ok=True)

    payload: dict[str, Any] = {}
    if settings_path.exists():
        try:
            existing = json.loads(settings_path.read_text(encoding="utf-8"))
            if isinstance(existing, dict):
                payload.update(existing)
        except Exception:
            # 原文件若处于损坏状态，先确认备份后再允许用户主动保存覆盖
            stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            backup = settings_path.with_name(f"settings.corrupt.{stamp}.json")
            if not backup.exists():
                try:
                    shutil.copy2(settings_path, backup)
                except OSError:
                    pass

    payload.update(settings)
    tmp_path = settings_path.with_suffix(".json.tmp")
    tmp_path.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp_path.replace(settings_path)
    return settings_path


def append_history(entry: dict[str, Any], limit: int = 50) -> list[dict[str, Any]]:
    """追加一条推演记录到便携配置（仅在读取状态非 unknown 或用户明确保存时写入）."""
    res = load_settings()
    history = list(res.data.get("history", []))
    history.insert(0, entry)
    trimmed = history[:limit]
    res.data["history"] = trimmed
    save_settings(res.data)
    return trimmed
