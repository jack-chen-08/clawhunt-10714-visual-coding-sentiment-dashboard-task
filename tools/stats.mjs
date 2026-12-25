import { readFileSync } from "node:fs";
import { parseCsv, dailySeries, emotionIndex, topKeywords, topicClusters, platformStats, alertDays, filterRows, windowDays } from "../solution/src/metrics.mjs";

const rows = parseCsv(readFileSync(new URL("../inputs/数据/舆情监测_3000条.csv", import.meta.url), "utf8"));
console.log("rows", rows.length, "days", new Set(rows.map((r) => r.day)).size);
console.log("emotionIndex", emotionIndex(rows).toFixed(4));
console.log("series", dailySeries(rows).length, "maxBurst", Math.max(...dailySeries(rows).map((d) => d.burstIndex)).toFixed(2));
console.log("kw", topKeywords(rows, 3).map((k) => `${k.word}:${k.count}`).join(" "));
console.log("clusters", topicClusters(rows).map((c) => `${c.topic}:${c.total}:${c.emotionIndex}:${c.burstMax}:${c.alert}`).join(" | "));
console.log("alerts", alertDays(rows).map((a) => `${a.day}:${a.level}:${a.burstIndex}`).join(" "));
console.log("plat", platformStats(rows).map((p) => `${p.platform}:${p.total}:${p.emotionIndex}`).join(" "));
console.log("d7", windowDays(rows, 7).length, "fB", filterRows(rows, { platforms: ["微博"], topics: ["产品质量"] }).length);
