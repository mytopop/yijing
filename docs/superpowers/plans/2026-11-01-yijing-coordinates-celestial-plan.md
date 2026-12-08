# 《易经数理秘笈》全息动态推演台实现计划 (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 彻底重构华夏浑天立体天球仪为《易经数理秘笈》核心数理推演台，解决俯瞰文字看不清、中心与北斗遮挡、HUD 自动收回，并实现纯数学 UV 拾取 64 卦与 WebGL 全息能量光柱联动。

**Architecture:** 原生纯净轻量架构 (Vanilla HTML5 + JS + Three.js + 自定义 WebGL GLSL ShaderMaterial)。地盘为宋刻木拓高精底座，天球为纯净空灵光幕，引力光柱贯穿天地交泰。

**Tech Stack:** Three.js r128, WebGL, GLSL, HTML5 Canvas 2D Retina 4096, CSS3 Transitions.

**Spec:** [2026-11-01-yijing-coordinates-celestial-design.md](file:///e:/文档/我的文档/易经数理/docs/superpowers/specs/2026-11-01-yijing-coordinates-celestial-design.md)

## Global Constraints

- 严禁使用任何 emoji 字符。
- 所有回复、代码注释与任务清单均使用中文。
- 尽量在现有文件 `pages/coordinates12.html` 与 `js/coordinates12.js` 基础上修改，非必要不新建多余文件或副本。
- 本机桌面物理路径为 `D:\桌面`。
- 目标驱动与证据验收：每个任务完成后必须在浏览器中取证验证。

---

### Task 1: 极轴俯瞰视角智能防遮挡系统 (Top View Smart Anti-Occlusion)

**Files:**
- Modify: `js/coordinates12.js:2410-2445` (在 `setupViewButton` 中完善俯瞰视角对紫微星、光晕与北斗七星的动态显隐控制)

**Interfaces:**
- Consumes: `this.layerGroups.dipper`, `this.earthCore`, `this.polarisHalo`, `this.polarisMesh`
- Produces: 俯瞰视角下中心紫微星及北斗七星 100% 自动隐藏；切回其他视角平滑恢复。

- [ ] **Step 1: 定位紫微星星体与光晕的引用变量**
  在 `createPolarAxisAndPolaris` 中确保紫微星主发光球、光晕网格与标签挂载至可单独控制的实例属性（如 `this.polarisMesh`、`this.polarisHalo`、`this.polarisLabel`）。

- [ ] **Step 2: 改造 `setupViewButton` 视角切换逻辑**
  当 `id === "btn-view-top"` 时：
  - 自动设置 `this.layerGroups.dipper.visible = false`；
  - 自动设置 `this.polarisMesh.visible = false`，`this.polarisHalo.visible = false`，`if (this.polarisLabel) this.polarisLabel.visible = false`；
  - 同步更新右侧图层面板中北斗七星开关的状态样式；
  当切换到其他视角时：
  - 恢复 `this.layerGroups.dipper.visible = this.layers.dipper`；
  - 恢复 `this.polarisMesh.visible = true`，`this.polarisHalo.visible = true`；
  - 恢复图层开关状态。

- [ ] **Step 3: 运行语法检查与验证**
  运行 `node -c ../js/coordinates12.js` 验证语法正确。

---

### Task 2: Retina 4096 超清宋刻木拓地盘重绘 (Retina 4096 Ground Texture)

**Files:**
- Modify: `js/coordinates12.js:460-640` (重绘 `createHex64GroundCanvas`)

**Interfaces:**
- Consumes: 《易经数理秘笈》图二六层六十四卦拓扑数据与中心十二方位盘
- Produces: 4096×4096 Retina 级 CanvasTexture，卦名与卦号粗黑高反差，刀刻般清晰。

- [ ] **Step 1: 升级画布尺寸至 4096×4096**
  将 `createHex64GroundCanvas` 中的画布尺寸升级为 4096×4096，并配置各层尺寸与字号等比例放大。

- [ ] **Step 2: 重排每一卦的卦名与序号版式**
  - 将卦名与数字（如“乾 1”、“坤 2”、“屯 3”...至“未济 64”）采用深黑浓墨加粗正楷重绘；
  - 外层回字形分割线采用古铜金色 3.5px 清晰细线；
  - 中心十二地支与天门地户通衢线加粗清晰可见；
  - 确保生成的高清材质 `generateMipmaps = true`，`minFilter = THREE.LinearMipmapLinearFilter`。

- [ ] **Step 3: 语法检查与渲染验证**
  运行 `node -c ../js/coordinates12.js` 检查语法。

---

### Task 3: 纯数学 UV 几何逆映射（Raycast Picking）与卦格精准拾取

**Files:**
- Modify: `js/coordinates12.js:650-750, 2450-2520`

**Interfaces:**
- Consumes: 鼠标点击相交点 `intersection.uv`
- Produces: `getHexagramByUV(u, v)` 返回精确的卦序号、卦名、所属层数（1~6）、对应坐标系统（天赤道/黄道/白道）。

- [ ] **Step 1: 编写六层回字形数学拓扑映射函数 `getHexagramByUV(u, v)`**
  根据中心十二方位盘与六层方框的比例区间（$R_0$ 至 $R_6$）及方位角，精确逆推点击的是哪一层、哪一个方位，映射出对应的六十四卦数据对象。

- [ ] **Step 2: 创建地盘单元格动态高亮框 `this.hexHighlightMesh`**
  在地盘平面上方微浮 0.01 高度处，动态根据选中的卦位坐标更新一个半透明古金发光矩形网格。

- [ ] **Step 3: 语法检查与功能自测**
  运行 `node -c ../js/coordinates12.js` 验证无误。

---

### Task 4: 自定义 WebGL 全息能量光柱 Shader 与天地交泰联动

**Files:**
- Modify: `js/coordinates12.js:2050-2180, 2600-2720`

**Interfaces:**
- Consumes: 选中的卦位世界坐标、所属天球大圈高度与类型
- Produces: 动态竖立的透明粒子流动光柱，直连天界三大规圈；激活底部题签并在 5 秒后自动收回。

- [ ] **Step 1: 构建能量引力光柱材质 `createGravityBeamShaderMaterial`**
  使用 WebGL GLSL 编写顶点与片元着色器：
  - 顶点着色器传递高度与 UV；
  - 片元着色器实现沿 Y 轴流动的光子波纹 + 菲涅尔边缘发光衰减，颜色根据所连大圈智能匹配（四正朱砂红、四墓赤金、四生秘色青）。

- [ ] **Step 2: 绑定点击触发光柱升起与坐标圈共振**
  当用户点击地盘卦位时：
  - 引力光柱从地盘垂直升腾至上方对应大圈；
  - 对应大圈光晕脉冲加速；
  - 底部数据题签滑出展示数理公式，5 秒无操作自动淡出收回。

- [ ] **Step 3: 语法检查**
  运行 `node -c ../js/coordinates12.js`。

---

### Task 5: 全场景端到端浏览器自动化验证与截图取证

**Files:**
- Test via Puppeteer: `file:///e:/文档/我的文档/易经数理/pages/coordinates12.html`

- [ ] **Step 1: 启动浏览器导航至页面并等待加载完成**
- [ ] **Step 2: 触发“紫微极轴俯瞰”视角并截取全景图**
  验证中心紫微星是否完全消除遮挡、北斗七星是否自动隐藏、六十四卦文字是否刀刻般清晰。
- [ ] **Step 3: 触发地盘卦位点击交互**
  验证高亮框是否准确定位、通天引力光柱是否升起、底部详情题签是否弹出并能在 5 秒后自动关闭。
- [ ] **Step 4: 输出验收总结与成果**
