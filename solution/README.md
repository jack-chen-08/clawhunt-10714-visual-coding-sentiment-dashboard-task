# 参考成品 · 构建与启动说明

零依赖：不需要 `npm install`，不需要构建步骤，**离线可跑**（纪要第 6 条）。

## 启动（二选一）

```bash
bash run.sh                      # 根目录：跑用例 + 起服务 + 浏览器实跑 + 截图
# 或只看页面（需在 10714/ 根目录执行，静态服务要能访问 inputs/ 与 solution/）
python3 -m http.server 8080
# 浏览器打开 http://127.0.0.1:8080/solution/index.html
```

> 用 `file://` 直接打开会被浏览器的 `fetch` 同源策略拦住（页面内已有可见提示），
> 所以必须走 `http://`——这是纯静态工程唯一的环境要求。

## 目录

| 路径 | 作用 |
|:--|:--|
| `index.html` | 首屏骨架 + 控件（时间窗 / 平台 / 主题 / 爆发阈值 / 导出） |
| `src/metrics.mjs` | **纯函数**指标核：解析、分档、情绪指数、爆发指数、热词、聚类、平台统计、预警、筛选 |
| `src/charts.mjs` | 手写 SVG：堆叠面积、横向条、色阶；含图例 |
| `src/app.mjs` | 状态与渲染（单一数据流：控件只改 `state`，再 `render`） |
| `tests/metrics.test.mjs` | 13 条 `node:test` 断言，数字全部对 `inputs/数据/舆情监测_3000条.csv` 实测 |
| `tools/smoke.py` | headless Chromium 实跑：DOM 断言 + 两张截图落 `evidence/` |

## 指标口径（与 `TASK.md` / `需求纪要` 一致）

| 指标 | 公式 |
|:--|:--|
| 分档 | `> 0.2` 正面；`< −0.2` 负面；**边界归中性** |
| 情绪指数 | `(正面条数 − 负面条数) / 总条数`，保留 3 位显示 |
| 爆发指数 | `当天条数 / 前 7 天条数均值`；不足 7 天用已有天数；首日 = `1` |
| 负面占比（KPI） | `负面条数 / 总条数`（与分档同源） |
| 预警日 | `爆发指数 ≥ 阈值`（默认 2.0）**或** `情绪指数 ≤ −0.25` |
| 主题状态 | `爆发` / `负面` / `常态` 三态，随阈值实时重算 |

## 实测（2026-12-26，本机 node v22 + Chromium 1260）

```bash
node --test solution/tests/*.test.mjs   # tests 13 / pass 13 / fail 0
python3 solution/tools/smoke.py         # RESULT: PASS（kpi 3,000 / 表 6 行 / 预警 3 条 / 7天 779 条）
bash run.sh                             # 末行 RESULT: PASS
```
