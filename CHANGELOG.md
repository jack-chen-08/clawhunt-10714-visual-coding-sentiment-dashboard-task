# 改动记录 · 10714 舆情监测数据看板

## v1.0 — 2026-12-26
- 数据集：`tools/gen_dataset.py`（种子 20261116）→ `inputs/数据/舆情监测_3000条.csv`，3000 行 / 30 天（2026-11-16~12-15）；埋点 12-06 爆发、12-09 负面抬升。
- 纯函数指标核 `solution/src/metrics.mjs`：解析/分档/情绪指数/爆发指数/热词/主题聚类/平台统计/预警日/筛选/窗口。
- 手写 SVG `solution/src/charts.mjs`：堆叠面积（含三色图例）、横向条、色阶。
- 交互 `solution/src/app.mjs`：近 7/14/30 天、平台与主题筛选、爆发阈值滑块、导出筛选 CSV、四 KPI 联动。
- 测试：`solution/tests/metrics.test.mjs` 13 条（13/13 通过）；`solution/tools/smoke.py` headless 实跑（KPI 3,000 / 表 6 行 / 预警 3 条 / 近 7 天 779 条 / 0 JS 错误）。
- 文档：`TASK.md`（R1→R3）、`rubric.md`（16 条是/否）、`inputs/`（数据字典、需求纪要、布局线框）、`PROVENANCE.md` + sha256 清单、`LICENSE`（CC BY 4.0）。
