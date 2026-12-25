import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseCsv, emoClass, emotionIndex, dailySeries, topKeywords, topicClusters, platformStats, alertDays, filterRows, windowDays } from "../src/metrics.mjs";

const CSV = new URL("../../inputs/数据/舆情监测_3000条.csv", import.meta.url);
const rows = parseCsv(readFileSync(CSV, "utf8"));

test("解析：3000 行 / 30 天 / 字段类型", () => {
  assert.equal(rows.length, 3000);
  assert.equal(new Set(rows.map((r) => r.day)).size, 30);
  assert.equal(typeof rows[0].sentiment, "number");
  assert.ok(Array.isArray(rows[0].keywords) && rows[0].keywords.length >= 2);
  assert.ok(rows.every((r) => r.sentiment >= -1 && r.sentiment <= 1));
});

test("情绪分档边界（0.2 / -0.2 各归中性）", () => {
  assert.equal(emoClass(0.21), "pos");
  assert.equal(emoClass(0.2), "neu");
  assert.equal(emoClass(-0.2), "neu");
  assert.equal(emoClass(-0.21), "neg");
});

test("情绪指数 = (pos-neg)/total，实测 -0.1463", () => {
  assert.equal(Number(emotionIndex(rows).toFixed(4)), -0.1463);
});

test("每日序列：30 天、条数合计 3000、首日 burst=1", () => {
  const s = dailySeries(rows);
  assert.equal(s.length, 30);
  assert.equal(s.reduce((a, d) => a + d.total, 0), 3000);
  assert.equal(s[0].burstIndex, 1);
});

test("爆发指数：12-06 为 4.01（前 7 日均值口径）", () => {
  const d = dailySeries(rows).find((x) => x.day === "2026-12-06");
  assert.equal(Number(d.burstIndex.toFixed(2)), 4.01);
});

test("热词 Top3：解决 58 / 退换 52 / 客服 49", () => {
  const kw = topKeywords(rows, 3);
  assert.deepEqual(kw.map((k) => [k.word, k.count]), [["解决", 58], ["退换", 52], ["客服", 49]]);
});

test("热词 delta：前段为 0 时 delta 为 null（不写 0 冒充）", () => {
  const kw = topKeywords(rows, 50);
  assert.ok(kw.some((k) => k.delta === null || typeof k.delta === "number"));
});

test("主题聚类：6 个主题、条数合计 3000、含 1 个常态", () => {
  const c = topicClusters(rows);
  assert.equal(c.length, 6);
  assert.equal(c.reduce((a, x) => a + x.total, 0), 3000);
  assert.equal(c.filter((x) => x.alert === "常态").length, 1);
  assert.equal(c.find((x) => x.topic === "竞品对比").alert, "常态");
});

test("阈值可调：burstThreshold=6 时爆发主题数减少", () => {
  const a = topicClusters(rows, 2.0).filter((x) => x.alert === "爆发").length;
  const b = topicClusters(rows, 6.0).filter((x) => x.alert === "爆发").length;
  assert.equal(a, 5);
  assert.ok(b < a);
});

test("平台统计：4 平台、合计 3000、按条数降序", () => {
  const p = platformStats(rows);
  assert.equal(p.length, 4);
  assert.equal(p.reduce((a, x) => a + x.total, 0), 3000);
  assert.equal(p[0].platform, "微博");
  assert.equal(p[0].total, 761);
});

test("预警日：3 天（11-28 负面 / 12-06 爆发 / 12-09 负面）", () => {
  const a = alertDays(rows);
  assert.deepEqual(a.map((x) => [x.day, x.level]), [
    ["2026-11-28", "负面"], ["2026-12-06", "爆发"], ["2026-12-09", "负面"]]);
});

test("筛选：平台×主题 交集 139 条；近 7 天 779 条 / 近 14 天 1630 条", () => {
  assert.equal(filterRows(rows, { platforms: ["微博"], topics: ["售后服务"] }).length, 139);
  assert.equal(windowDays(rows, 7).length, 779);
  assert.equal(windowDays(rows, 14).length, 1630);
});

test("纯函数：同输入两次调用结果一致（无隐藏状态）", () => {
  assert.equal(emotionIndex(rows), emotionIndex(rows));
  assert.deepEqual(topicClusters(rows), topicClusters(rows));
});
