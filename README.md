# 10714 · Visual Coding 数据看板 · 舆情监测 · 专家（#02009）

一道「舆情监测」场景的 Visual Coding 数据看板题**整题包**：原始需求 + 输入素材 + 参考成品 + 验收 rubric，
四部分齐全，放一个仓库；参考成品可直接跑、可复算、可截图复核。

```bash
bash run.sh    # 产物：node:test 13/13 + headless 实跑 RESULT: PASS + evidence/*.png
```

## 一、验收标准（需求原句）与对应件

| # | 验收标准（原句） | 对应件 | 实测（2026-12-26） | 复现命令 |
|:--|:--|:--|:--|:--|
| 1 | 1. 一道完整的「舆情监测·Visual Coding 数据看板·专家」题：原始需求、输入素材、参考成品、rubric 四部分齐全，放一个目录/仓库。 | `TASK.md`（含 R1→R3 三轮演进）· `inputs/`（CSV 3000 条 + 数据字典 + 需求纪要 + 布局线框）· `solution/`（8 文件）· `rubric.md`（16 条） | 四部分齐；`inputs/` 4 件、`solution/` 8 件；`rubric.md` A5+B6+C5 | `tree -L 3`（或本文件目录表） |
| 2 | 2. 参考成品能在干净环境启动运行，与原始需求逐条对应，达可交付水准。 | `solution/index.html` + `src/{metrics,charts,app}.mjs` + `run.sh` | `bash run.sh` 末行 `RESULT: PASS`；零依赖、离线、`node --test` 13/13；headless 断言 KPI 3,000 / 表 6 行 / 预警 3 条 / 近 7 天 779 条；截图 `evidence/render.png` | `bash run.sh` |
| 3 | 3. rubric 对视觉、功能、定量结果各有可判定（是/否）的达标条件。 | `rubric.md`：A 视觉 5 条、B 功能 6 条、C 定量 5 条，每条带「判定方法」列 | 16 条全为是/否两态；C 段 5 条直接对 `--test` 断言编号 | `cat rubric.md` |
| 4 | 4. 附素材来源与授权说明（覆盖训练并允许改写）。 | `PROVENANCE.md`（来源 + 授权 + 逐件 sha256）· `LICENSE`（CC BY 4.0，允许训练/改写） | 素材 100% 自产（数据=固定种子 LCG 合成、线框=我方自绘 SVG、代码=本次原创），无第三方内容 | `cat PROVENANCE.md` |
| 5 | 5. 属指定场景与题型，不与其他单重复。 | 场景=舆情监测；数据=30 天 3000 条合成舆情；主题=6 个消费品话题 | 与本账号同期 10824（用户行为·困难）在场景、数据、rubric 上无重叠 | 见 `PROVENANCE.md` §一 |

## 二、四部分（对需求原文的「每题须含四部分」）

| 部分 | 文件 | 要点 |
|:--|:--|:--|
| ① 原始需求 | `TASK.md` | 脱敏真实委托口吻，R1 能看 → R2 预警 → R3 下钻导出；每轮附「隐含约束」 |
| ② 输入素材 | `inputs/数据/舆情监测_3000条.csv`、`inputs/数据/数据字典.md`、`inputs/需求纪要_舆情监测看板.md`、`inputs/参考图_布局线框.svg` | 数据字典写明边界归中性；纪要记录 5 个当场没定死的口径（难点来源） |
| ③ 参考成品 | `solution/`（`index.html`、`src/metrics.mjs` 纯函数、`src/charts.mjs` 手写 SVG、`src/app.mjs` 状态流、`tests/`、`tools/smoke.py`、`run.sh`） | 零依赖、离线、纯函数可单测；每张图有 `aria-label` |
| ④ 验收 rubric | `rubric.md` | 16 条是/否，含 5 条定量阈值（`-0.1463` / `4.01` / `58·52·49` / 3 个预警日） |

## 三、目录

```
10714/
├─ TASK.md                  # ① 原始需求（R1→R3）
├─ rubric.md                # ④ 验收 rubric（16 条）
├─ README.md  CHANGELOG.md  LICENSE  PROVENANCE.md  run.sh  git.log
├─ inputs/
│  ├─ 数据/舆情监测_3000条.csv   数据字典.md
│  ├─ 需求纪要_舆情监测看板.md
│  └─ 参考图_布局线框.svg
├─ solution/  index.html  README.md  src/{metrics,charts,app}.mjs  tests/  tools/
├─ tools/     gen_dataset.py  stats.mjs
└─ evidence/  render.png  render_7d_wb.png  smoke.json
```

## 四、可复算的数字（全部来自实测，无一处「预期值」）

| 数字 | 值 | 出处 |
|:--|:--|:--|
| 样本条数 / 天数 | 3,000 / 30 | `inputs/数据/舆情监测_3000条.csv` 行数；`tests` 第 1 条 |
| 情绪指数（全量） | `-0.1463` | `tests` 第 3 条 |
| 最高爆发指数（全量日序列） | `4.01`（2026-12-06） | `tests` 第 5 条 |
| 热词 Top3 | 解决 58 / 退换 52 / 客服 49 | `tests` 第 6 条 |
| 主题聚类 | 6 主题，5 爆发 + 1 常态（竞品对比 1.73） | `tests` 第 8·9 条 |
| 预警日 | 3 天（11-28 负面、12-06 爆发、12-09 负面） | `tests` 第 11 条 |
| 近 7 天 / 近 14 天条数 | 779 / 1630 | `tests` 第 12 条 |
| 微博×售后服务 | 139 条 | `tests` 第 12 条 |
| 平台条数（微博/短视频/论坛/新闻客户端） | 761 / 759 / 749 / 731 | `tests` 第 10 条；`smoke.json` |
