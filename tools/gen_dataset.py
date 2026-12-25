#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成「舆情监测」合成数据集（确定性；不含真实生产数据/个人隐私）。

输出: 舆情监测_3000条.csv
用法: python3 gen_dataset.py [out.csv]
"""
import csv
import sys
from pathlib import Path

SEED = 20261116
N_DAYS = 30
START = "2026-11-16"
PLATFORMS = ["微博", "短视频", "新闻客户端", "论坛"]
TOPICS = ["产品质量", "售后服务", "价格舆情", "竞品对比", "物流配送", "直播带货"]
REGIONS = ["广东", "北京", "江苏", "浙江", "上海", "四川", "山东", "河南", "湖北", "福建"]
WORDS = {
    "产品质量": ["发热", "做工", "掉漆", "异味", "续航", "屏幕", "卡顿", "手感", "开箱", "翻车"],
    "售后服务": ["退换", "客服", "保修", "无人应答", "上门", "配件", "发票", "回应", "推诿", "解决"],
    "价格舆情": ["涨价", "降价", "补贴", "划算", "贵了", "优惠券", "秒杀", "溢价", "性价比", "不值"],
    "竞品对比": ["参数", "对标", "评测", "横评", "代差", "同价位", "换门", "口碑", "谁强", "借势"],
    "物流配送": ["发货", "签收", "破损", "延迟", "驿站", "加急", "运单", "派送", "缺件", "缺货"],
    "直播带货": ["主播", "话术", "限量", "秒空", "返场", "抽奖", "坑位", "口播", "链接", "福利"],
}


class LCG:
    def __init__(self, seed):
        self.s = seed & 0xFFFFFFFF

    def next(self):
        self.s = (1664525 * self.s + 1013904223) & 0xFFFFFFFF
        return self.s / 0x100000000

    def pick(self, seq):
        return seq[int(self.next() * len(seq)) % len(seq)]


def main():
    out = Path(sys.argv[1] if len(sys.argv) > 1 else "舆情监测_3000条.csv")
    r = LCG(SEED)
    rows = []
    # 每日条数底噪 80~120；第 21 天爆发（全平台），第 24 天负面抬升
    for i in range(3000):
        day = int(r.next() * N_DAYS)
        if i < 260:
            day = 20  # 爆发日
        elif i < 420:
            day = 23  # 负面抬升日
        hh = int(r.next() * 24)
        mm = int(r.next() * 60)
        ss = int(r.next() * 60)
        ts = f"{START} {hh:02d}:{mm:02d}:{ss:02d}" if day == 0 else ""
        if day:
            # 日期算术：START + day
            from datetime import date, timedelta
            d = date.fromisoformat(START) + timedelta(days=day)
            ts = f"{d.isoformat()} {hh:02d}:{mm:02d}:{ss:02d}"
        topic = r.pick(TOPICS)
        if i < 260:  # 爆发日：量集中在 产品质量 / 售后服务 / 直播带货
            topic = r.pick(["产品质量", "产品质量", "售后服务", "售后服务", "直播带货"])
        elif i < 420:  # 负面抬升日：集中在 售后服务 / 物流配送
            topic = r.pick(["售后服务", "售后服务", "物流配送"])
        platform = r.pick(PLATFORMS)
        base = r.next() * 2 - 1
        if day == 20:
            base = base * 0.4 - 0.55 if topic in ("产品质量", "售后服务") else base * 0.6
        if day == 23:
            base = -abs(base) - 0.25
        sent = round(max(-1.0, min(1.0, base)), 2)
        kws = sorted({r.pick(WORDS[topic]) for _ in range(2 + int(r.next() * 2))})
        rows.append({
            "id": f"P{i + 1:05d}",
            "ts": ts,
            "platform": platform,
            "topic": topic,
            "sentiment": sent,
            "keywords": "|".join(kws),
            "region": r.pick(REGIONS),
            "likes": int(r.next() ** 2 * 4000),
            "reposts": int(r.next() ** 3 * 600),
            "followers": int(r.next() * 100000),
        })
    rows.sort(key=lambda x: x["ts"])
    out.parent.mkdir(parents=True, exist_ok=True)
    with out.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    print("rows", len(rows), "->", out)


if __name__ == "__main__":
    main()
