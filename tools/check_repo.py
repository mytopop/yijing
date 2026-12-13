# -*- coding: utf-8 -*-
"""
易经数理秘笈 (Yijing Mathematics) 仓库质量门禁与自动化检查脚本

用法:
  python tools/check_repo.py --lint        # 静态语法、占位符、相对链接与禁 emoji 校验
  python tools/check_repo.py --full        # 执行 lint + 全量单元测试 (tests/test_*.py)
  python tools/check_repo.py --build-check # 校验桌面演进与发版前置产物就绪状态
"""

import argparse
import os
import py_compile
import re
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SKIP_DIRS = {
    ".git",
    ".venv",
    "node_modules",
    "__pycache__",
    "scratch",
    "raw",
    "skills",
    "wiki",
    "杂项",
    "dist",
    "build",
    "2_易经数理秘笈-梁致堂_.pdf-9fb43a8e-329a-4ab8-8426-2f0b90c59d95",
    "docs/book_source",
    "docs/articles",
    "docs/papers",
    "docs/superpowers",
}

ACTIVE_CONFIG_DOCS = [
    "AGENTS.md",
    "LESSONS.md",
    "CHANGELOG.md",
    "SECURITY.md",
    "CONTRIBUTING.md",
    "README.md",
    "README.en.md",
    "docs/project-brief.md",
    "docs/decisions.md",
    "docs/environments.md",
    "docs/contributors.md",
    "docs/release.md",
    "docs/loops/README.md",
    "docs/loops/1-github-and-community.md",
    "docs/loops/2-social-feedback.md",
    "docs/loops/3-nightly-review.md",
    "docs/standards/python.md",
    "docs/standards/web-js.md",
    "docs/subsystems/README.md",
    "docs/subsystems/desktop-app.md",
    "docs/subsystems/celestial-sphere.md",
    "docs/subsystems/taiyi-jiugong.md",
    "docs/subsystems/math-pipeline.md",
    "docs/subsystems/hexagrams-topology.md",
    "docs/subsystems/stellarium-and-cli.md",
]

EMOJI_PATTERN = re.compile(r"[\U0001F300-\U0001FAFF\U0001F1E6-\U0001F1FF]")


def _is_skipped(rel_path: str) -> bool:
    norm = rel_path.replace("\\", "/")
    for d in SKIP_DIRS:
        if norm == d or norm.startswith(d + "/"):
            return True
    return False


def check_python_syntax() -> list[str]:
    errors = []
    checked = 0
    for dp, _, fns in os.walk(ROOT):
        rel_dir = os.path.relpath(dp, ROOT)
        if rel_dir != "." and _is_skipped(rel_dir):
            continue
        for fn in sorted(fns):
            if not fn.endswith(".py"):
                continue
            rel = os.path.relpath(os.path.join(dp, fn), ROOT)
            if _is_skipped(rel):
                continue
            full = os.path.join(dp, fn)
            try:
                py_compile.compile(full, doraise=True)
                checked += 1
            except py_compile.PyCompileError as exc:
                errors.append(f"Python syntax error in {rel}: {exc}")
    print(f"[lint] py_compile checked {checked} files")
    return errors


def check_js_syntax() -> list[str]:
    node = shutil.which("node")
    if not node:
        print("[lint] node not found; JS syntax check skipped")
        return []
    errors = []
    checked = 0
    js_dir = os.path.join(ROOT, "js")
    if os.path.isdir(js_dir):
        for fn in sorted(os.listdir(js_dir)):
            if not fn.endswith(".js"):
                continue
            full = os.path.join(js_dir, fn)
            res = subprocess.run(
                [node, "--check", full],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
            )
            checked += 1
            if res.returncode != 0:
                errors.append(f"JS syntax error in js/{fn}: {res.stderr.strip()}")
    print(f"[lint] node --check checked {checked} files")
    return errors


def check_placeholders_and_examples() -> list[str]:
    errors = []
    token_re = re.compile(r"\{\{[A-Z0-9_]+\}\}")
    for rel in ACTIVE_CONFIG_DOCS:
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full):
            errors.append(f"Missing required doc: {rel}")
            continue
        with open(full, "r", encoding="utf-8") as f:
            txt = f.read()
        for m in token_re.finditer(txt):
            errors.append(f"Unreplaced token {m.group(0)} in {rel}")
    for rel in ("docs/project-brief.md", "docs/decisions.md", "docs/environments.md"):
        full = os.path.join(ROOT, rel)
        if os.path.isfile(full):
            with open(full, "r", encoding="utf-8") as f:
                txt = f.read()
            if "Example from magpie" in txt or "<one-line" in txt.lower():
                errors.append(f"Base example stub remains in {rel}")
    print(f"[lint] placeholder audit checked {len(ACTIVE_CONFIG_DOCS)} docs")
    return errors


def _slugify_heading(title: str) -> str:
    slug = title.strip().lower()
    slug = re.sub(r"[`*_~()（）【】\[\].,:;!?/\\|&'\"<>“”‘’、，。：；！？·]", "", slug)
    slug = re.sub(r"\s+", "-", slug)
    slug = slug.strip("-")
    return slug


def _extract_anchors(md_path: str) -> set[str]:
    anchors = set()
    with open(md_path, "r", encoding="utf-8", errors="replace") as f:
        in_fence = False
        for line in f:
            stripped = line.strip()
            if stripped.startswith("```"):
                in_fence = not in_fence
                continue
            if in_fence:
                continue
            m = re.match(r"^#{1,6}\s+(.+)$", stripped)
            if m:
                anchors.add(_slugify_heading(m.group(1)))
    return anchors


def check_markdown_links() -> list[str]:
    errors = []
    link_re = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
    checked = 0
    for rel in ACTIVE_CONFIG_DOCS + ["docs/bootstrap.md", "docs/code-standards.md"]:
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full):
            continue
        with open(full, "r", encoding="utf-8") as f:
            lines = f.readlines()
        in_fence = False
        for lineno, line in enumerate(lines, 1):
            if line.strip().startswith("```"):
                in_fence = not in_fence
                continue
            if in_fence:
                continue
            for m in link_re.finditer(line):
                target = m.group(1).strip().split()[0]
                if target.startswith(("http://", "https://", "mailto:", "file://")):
                    continue
                if target.startswith("#"):
                    anchor = _slugify_heading(target[1:])
                    if anchor not in _extract_anchors(full):
                        errors.append(f"Broken anchor {target} in {rel}:{lineno}")
                    continue
                path_part, _, frag = target.partition("#")
                resolved = os.path.normpath(os.path.join(os.path.dirname(full), path_part))
                if not os.path.exists(resolved):
                    errors.append(f"Broken relative link {target} in {rel}:{lineno}")
                elif frag and resolved.endswith(".md"):
                    anchor = _slugify_heading(frag)
                    if anchor not in _extract_anchors(resolved):
                        errors.append(f"Broken target anchor {target} in {rel}:{lineno}")
        checked += 1
    print(f"[lint] markdown link audit checked {checked} docs")
    return errors


def check_no_emoji() -> list[str]:
    errors = []
    targets = list(ACTIVE_CONFIG_DOCS) + [
        "index.html",
        "bazi_warp.py",
        "generate_taiyi_landscape.py",
        "pyproject.toml",
    ]
    for sub in ("app", "pages", "js", "tools", "tests"):
        sub_dir = os.path.join(ROOT, sub)
        if os.path.isdir(sub_dir):
            for dirpath, _dirnames, filenames in os.walk(sub_dir):
                for fn in sorted(filenames):
                    if fn.endswith((".html", ".js", ".py")):
                        rel = os.path.relpath(os.path.join(dirpath, fn), ROOT).replace("\\", "/")
                        targets.append(rel)

    for rel in targets:
        full = os.path.join(ROOT, rel)
        if not os.path.isfile(full):
            continue
        with open(full, "r", encoding="utf-8", errors="replace") as f:
            for lineno, line in enumerate(f, 1):
                if EMOJI_PATTERN.search(line):
                    errors.append(f"Emoji character disallowed in {rel}:{lineno}")
    print(f"[lint] emoji ban checked {len(targets)} files")
    return errors


def check_no_webview() -> list[str]:
    errors = []
    app_dir = os.path.join(ROOT, "app")
    if not os.path.isdir(app_dir):
        return errors
    checked = 0
    for dirpath, _dirnames, filenames in os.walk(app_dir):
        for fn in sorted(filenames):
            if fn.endswith(".py"):
                full = os.path.join(dirpath, fn)
                checked += 1
                with open(full, "r", encoding="utf-8", errors="replace") as f:
                    text = f.read()
                for forbidden in ("QWebEngineView", "QtWebEngine", "WebEngineWidgets"):
                    if forbidden in text:
                        rel = os.path.relpath(full, ROOT).replace("\\", "/")
                        errors.append(f"Forbidden WebView symbol '{forbidden}' in {rel}")
    print(f"[lint] native-only audit checked {checked} app files")
    return errors


def run_lint() -> int:
    errors = []
    errors.extend(check_python_syntax())
    errors.extend(check_js_syntax())
    errors.extend(check_placeholders_and_examples())
    errors.extend(check_markdown_links())
    errors.extend(check_no_emoji())
    errors.extend(check_no_webview())
    if errors:
        print("\n[FAIL] Lint errors found:")
        for e in errors:
            print("  -", e)
        return 1
    print("[OK] Lint checks passed.")
    return 0


def run_tests() -> int:
    tests_dir = os.path.join(ROOT, "tests")
    if not os.path.isdir(tests_dir):
        print("[FAIL] Missing tests/ directory")
        return 1
    res = subprocess.run(
        [sys.executable, "-m", "unittest", "discover", "-s", tests_dir, "-p", "test_*.py", "-v"],
        cwd=ROOT,
    )
    return res.returncode


def run_build_check() -> int:
    required = [
        "pyproject.toml",
        "app/main.py",
        "tools/build_exe.py",
        "index.html",
        "LICENSE",
        "bazi_warp.py",
        "generate_taiyi_landscape.py",
        "pages/coordinates12.html",
        "js/coordinates12.js",
        "js/zhoutian360.js",
    ]
    missing = [r for r in required if not os.path.exists(os.path.join(ROOT, r))]
    if missing:
        print("[FAIL] Missing release/build entry files:", missing)
        return 1
    print("[OK] Build/packaging readiness check passed.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Yijing Mathematics repository checks")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--lint", action="store_true", help="Run syntax, token, link, and emoji checks")
    group.add_argument("--full", action="store_true", help="Run lint and full unit test suite")
    group.add_argument("--build-check", action="store_true", help="Verify packaging entrypoints exist")
    args = parser.parse_args()

    if args.lint:
        return run_lint()
    if args.build_check:
        return run_build_check()
    if args.full:
        rc = run_lint()
        if rc != 0:
            return rc
        return run_tests()
    return 0


if __name__ == "__main__":
    sys.exit(main())
