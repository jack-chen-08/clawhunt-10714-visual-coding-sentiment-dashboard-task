# 来源与授权说明 · 10714（舆情监测数据看板·专家）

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

| 文件 | 字节 | sha256 |
|:--|--:|:--|
| `CHANGELOG.md` | 1030 | `d60f9d856b8aaa3392743fd9e4d0b6206a923fd8d54087fc8408440aae1e4c84` |
| `LICENSE` | 733 | `0965f223cb41b02bde1abac33ded07867961c60c40d1181fea9688a7bfd2f6b8` |
| `README.md` | 4698 | `7086410d5aff3981bdd74d35f609830161c77b5031e27654432ccc6acc5f1569` |
| `TASK.md` | 2744 | `4a01ccf0c086cffe142a5e6a900b15295ef4c9d9163f834900d44a10757850db` |
| `inputs/参考图_布局线框.svg` | 2467 | `5b7fa2dd59a31433066f984f5e74c3d24eea2c95d6319ef038001d4fb6447a4a` |
| `inputs/数据/数据字典.md` | 1922 | `7bdb8a1a6bac80772fdb6bb3cecfa2378dcdfb0c0d9bc0788f590a3737db9110` |
| `inputs/数据/舆情监测_3000条.csv` | 280494 | `9442508edfa35efc5170349e63af5373cd8172ca0802a29e891debcc8ad0a327` |
| `inputs/需求纪要_舆情监测看板.md` | 2559 | `f69cb87ce2b6a372bebe46360978c39aa1b49225691c4700848f5b2308d09f01` |
| `rubric.md` | 3300 | `a17531be24cfa72108cde4d6a445dca71e2a261752d9a38384625941840f3662` |
| `run.sh` | 544 | `69ab997755eebe2abb8503ff464c19320fdde7cb4b4cc5beb4130d3dd33fb7ea` |
| `solution/README.md` | 2253 | `3063135c1f950b18ee5dda88358a7a9a50f0cea065db9f93487c4a799181ec5f` |
| `solution/index.html` | 3359 | `34f41bfa721f536ed5a1d88f36cff47f138c0f4ea66089a81ff5c617dfadbde9` |
| `solution/src/app.mjs` | 5488 | `829c0b627d3f8c5234b80e15232e8b719fc01175b7e9a1f6df20a6c68ab05f84` |
| `solution/src/charts.mjs` | 3460 | `96eb658c7cae865ed141161c2542221e46e08cb9b88b6875d5deb80658316e2b` |
| `solution/src/metrics.mjs` | 4509 | `4943f34cf65f3c85e26d080ffa3ec078c3368e6b984c6abf1eb677feddcb64ff` |
| `solution/tests/metrics.test.mjs` | 3633 | `69dc926a821f4d61fb25e00cab029b9fdb815f95e8a024bbc48dc61be839117d` |
| `solution/tools/smoke.py` | 3881 | `4b17d1bc58820210c8c51f2393a33e4b508f9f9fd986e1037eab1cb9f57a7ba7` |
| `tools/gen_dataset.py` | 3954 | `f5586b52261a7a78c08977894ed5e51284a49823708527b05efc8474bf8a92f4` |
| `tools/make_provenance.py` | 2767 | `461e1dad20921ce2a43b7c3f1c231612ee3e96eba442d58b8c449e73b1b2ea9c` |
| `tools/stats.mjs` | 1150 | `bddfa27f1f3de18b6c52ab1a52fc96d3bb7d4944e9d2a0ec82dbe485da87fa99` |
