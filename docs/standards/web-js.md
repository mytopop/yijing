# Language addendum: Web & Vanilla JavaScript (当前可运行原型栈)

An addendum adds the rules that only make sense for one language or toolchain.
It does not replace [`../code-standards.md`](../code-standards.md); it says how
those rules are satisfied here. A reviewer reads the base standards first, then
this page.

## Toolchain

- Runtime & Language: HTML5 / Vanilla ES6+ JavaScript / CSS3（零构建依赖，可直接双击 `index.html` 或以静态 HTTP 服务运行）.
- 3D Rendering: Three.js `r128` + `OrbitControls`（通过 `<script>` 引入；目标 `.exe` 离线阶段或原生桌面重构后将彻底剥离外网 CDN）.
- Syntax Verification Toolchain: `Node.js 24` (`node --check`).

## Format and static analysis

- Check command: `python tools/check_repo.py --lint`（对 `js/*.js` 执行 `node --check` 语法与闭合检查）.
- Pure JS discipline:
  - 不引入 Webpack/Vite/Babel/React 等打包工程（参见 [`../decisions.md`](../decisions.md#演进路线从当前-web-原型重构为-python-312-与-pyside6-qt6-原生-windows-exe-桌面程序)）.
  - 严格禁用 `eval`、`new Function` 或从字符串动态拼接执行脚本.
  - 严禁出现类似坐标数组误写圆括号 `(-0.2, 0.3)` 的逗号运算符隐患（会退化为标量并在三维向量运算中产生 `NaN`）.

## Three.js & WebGL specific rules

- **Zero `NaN` bounding spheres**: 使用 `THREE.EllipseCurve(...).getPoints(N)` 构建闭合 `THREE.CatmullRomCurve3(..., true)` 前，必须 `.slice(0, -1)` 去除首尾重合点或直接使用 `THREE.TorusGeometry`，防止零长度弧段产生 `NaN` 切线.
- **Frustum & dynamic geometry**: 动态修改 `BufferGeometry` 顶点位置后须调用 `needsUpdate = true` 与 `computeBoundingSphere()`（或显式验证非空非 `NaN`）.
- **Resource & cache busting**: 修改 `js/*.js` 后若对应 HTML 引用了 `?v=` 查询参数版本戳，须同步更新版本号以防浏览器/WebView 命中旧缓存.

## Tests & Browser Verification

- Static syntax gate: `node --check js/<file>.js`.
- Math logic reuse: 关键数论法则（模 12 映射、模 81 归九、黄赤道与节气解算）在保持原型兼容的同时，应有独立 Python 对照测试确保两端算理一致性.
- Live UI verification: 所有改动 HTML/CSS/JS 的交付必须启动本地静态 HTTP 服务并在真实浏览器核验 **0 Console Errors**、无面板/字标截断及预期交互状态；无法在无头 CI 环境启动 WebGL 时，在提交信息中显式列出浏览器实测为本地运行项.
