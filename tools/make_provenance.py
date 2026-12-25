#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 PROVENANCE.md：来源/授权登记 + 逐件 sha256 清单。"""
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "__pycache__", "evidence"}
SKIP_FILES = {"PROVENANCE.md", "git.log"}

HEAD = """# 来源与授权说明 · 10714（舆情监测数据看板·专家）

## 一、来源（逐件）

| 件 | 来源 | 是否含第三方内容 | 授权 |
|:--|:--|:--|:--|
| `inputs/数据/舆情监测_3000条.csv` | **我方合成**：`tools/gen_dataset.py`，固定种子 `20261116` 的 LCG，可逐位复算 | 否（无真实生产数据/真实用户/隐私） | CC BY 4.0（本项目 `LICENSE`） |
| `inputs/数据/数据字典.md` | 我方撰写 | 否 | 同上 |
| `inputs/需求纪要_舆情监测看板.md` | 我方撰写（脱敏委托口吻，无姓名/公司名） | 否 | 同上 |
| `inputs/参考图_布局线框.svg` | **我方自绘 SVG**（非截图、非第三方设计稿） | 否 | 同上 |
| `TASK.md` / `rubric.md` | 我方撰写 | 否 | 同上 |
| `solution/*`（`index.html`、`src/*.mjs`、`tests/*`、`tools/smoke.py`） | 我方原创，零第三方依赖（无 npm 包、无 CDN、无字体文件） | 否 | 同上 |
| `tools/gen_dataset.py` / `tools/stats.mjs` | 我方原创 | 否 | 同上 |

## 二、授权（覆盖训练与改写）

本项目全部内容以 **CC BY 4.0** 发布（见 `LICENSE`）：**允许用于 AI 模型训练与评测、允许改写加工、允许商用**，
唯一条件是保留署名与许可声明（即本文件与 `LICENSE`）。

## 三、合规声明

- 无真实生产数据、无有效凭证/密钥、无个人隐私信息；`id`/`region`/`followers` 均为合成值。
- 无「无权对外交付的第三方内容」：零第三方代码、零第三方图片、零字体文件；线框为我方手绘 SVG。
- 数据中的「爆发日 / 负面日」是**人为埋点**（见 `数据字典.md`），用于让预警功能可判定，**不是**对真实舆情的推测。

## 四、逐件 sha256

"""


def main():
    rows = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file() or p.name in SKIP_FILES or p.name == "PROVENANCE.md":
            continue
        if any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts):
            continue
        h = hashlib.sha256(p.read_bytes()).hexdigest()
        rows.append((p.relative_to(ROOT).as_posix(), p.stat().st_size, h))

    manifest = "\n".join(f"| `{n}` | {s} | `{h}` |" for n, s, h in rows)
    (ROOT / "PROVENANCE.md").write_text(HEAD + "| 文件 | 字节 | sha256 |\n|:--|--:|:--|\n" + manifest + "\n", encoding="utf-8")
    print(f"PROVENANCE.md written, {len(rows)} files")


if __name__ == "__main__":
    main()
