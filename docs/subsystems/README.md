# Subsystem design references

These pages describe current responsibilities, runtime paths, state and
contracts. Start with the subsystem relevant to your task, then follow its
source links to verify the implementation you change.

A subsystem can span several HTML prototypes and Python modules. Its reference
describes the behavior those parts provide together; it does not need to list
every function.

## Index

| Subsystem | Reference |
| --- | --- |
| 原生 Windows 桌面应用子系统 (Native Desktop App) | [`desktop-app.md`](desktop-app.md) |
| 三维浑天天球仪与天象解算引擎 (3D Celestial Sphere & Ephemeris Solver) | [`celestial-sphere.md`](celestial-sphere.md) |
| 太乙九宫与周天 360° 矩阵引擎 (Taiyi 81-Palace & Zhoutian 360° Matrix) | [`taiyi-jiugong.md`](taiyi-jiugong.md) |
| 数理推演流水线与五大/七数定律 (Math Pipeline & Laws) | [`math-pipeline.md`](math-pipeline.md) |
| 六十四卦六爻拓扑与地盘交互 (64 Hexagrams Topology & Ground Dial) | [`hexagrams-topology.md`](hexagrams-topology.md) |
| Python 离线验算工具链与 Stellarium 联动 (Offline CLI & Stellarium Bridge) | [`stellarium-and-cli.md`](stellarium-and-cli.md) |

## Maintain a reference

Update the owning reference **in the same change** when a change alters a
documented responsibility, interface, state transition, runtime path,
compatibility rule, or failure behavior. An internal refactor that preserves
these contracts does not require a prose change.

Keep each fact in one reference and link to it from agent instructions or other
pages. Link to source files and named symbols rather than copying
implementation details that change frequently. Explain field meanings and
constraints that signatures alone do not express.

For a new reference, include:

- responsibilities and boundaries;
- the source of truth (file, symbol, or external system);
- main runtime paths;
- state transitions;
- important constraints;
- existing verification commands;
- failure and compatibility behavior where relevant.

Document current behavior separately from proposed changes; the proposal
belongs in its issue or PR.

## Describe a change's semantics

For each affected subsystem, explain the observable change with its trigger and
before/after behavior. Include changes to interfaces, state, compatibility and
failure behavior when relevant. Link the affected reference, implementation
and verification evidence. State when a refactor preserves the documented
behavior.

This is an author-provided explanation that a reviewer verifies against the
diff and surrounding code. It is not an automatically proven compatibility
verdict.

## Review a change

1. Identify the affected subsystem and the actual runtime path.
2. Compare the claimed before/after behavior with the base and head
   implementation. Trace relevant callers and state transitions beyond the
   changed lines.
3. Check that changed contracts appear in the owning reference and that source
   links still resolve.
4. Check that the cited tests or runtime evidence exercise the claimed
   behavior. Report checks that were not run.

A documentation update alone does not prove the implementation. Existing tests
and runtime evidence remain necessary for behavior changes.
