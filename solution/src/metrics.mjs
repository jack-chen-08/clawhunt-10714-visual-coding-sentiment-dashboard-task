// 纯函数指标核（无 DOM、无时钟、无随机）——浏览器与 node:test 共用同一份。

export const POS_T = 0.2;
export const NEG_T = -0.2;

export function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const head = lines.shift().split(",");
  const idx = Object.fromEntries(head.map((h, i) => [h, i]));
  const out = [];
  for (const line of lines) {
    const c = line.split(",");
    const ts = c[idx.ts];
    out.push({
      id: c[idx.id], ts, day: ts.slice(0, 10),
      platform: c[idx.platform], topic: c[idx.topic],
      sentiment: Number(c[idx.sentiment]),
      keywords: String(c[idx.keywords] || "").split("|").filter(Boolean),
      region: c[idx.region],
      likes: Number(c[idx.likes]), reposts: Number(c[idx.reposts]), followers: Number(c[idx.followers]),
    });
  }
  return out;
}

export function emoClass(s) { return s > POS_T ? "pos" : s < NEG_T ? "neg" : "neu"; }

export function emotionIndex(rows) {
  if (!rows.length) return 0;
  let pos = 0, neg = 0;
  for (const r of rows) { const k = emoClass(r.sentiment); if (k === "pos") pos++; else if (k === "neg") neg++; }
  return (pos - neg) / rows.length;
}

export function dailySeries(rows) {
  const days = [...new Set(rows.map((r) => r.day))].sort();
  const byDay = new Map(days.map((d) => [d, { day: d, pos: 0, neu: 0, neg: 0, total: 0 }]));
  for (const r of rows) {
    const b = byDay.get(r.day); b.total++; b[emoClass(r.sentiment)]++;
  }
  const arr = days.map((d) => byDay.get(d));
  arr.forEach((b, i) => {
    const prev = arr.slice(Math.max(0, i - 7), i);
    const mean = prev.length ? prev.reduce((a, x) => a + x.total, 0) / prev.length : 0;
    b.emotionIndex = b.total ? (b.pos - b.neg) / b.total : 0;
    b.burstIndex = prev.length ? b.total / Math.max(mean, 1) : 1;
  });
  return arr;
}

export function topKeywords(rows, n = 10) {
  const cur = new Map(), prev = new Map();
  const dayList = [...new Set(rows.map((r) => r.day))].sort();
  const mid = dayList[Math.max(0, dayList.length - 7)];
  for (const r of rows) {
    const tgt = r.day >= mid ? cur : prev;
    for (const w of r.keywords) tgt.set(w, (tgt.get(w) || 0) + 1);
  }
  const out = [...cur].map(([word, count]) => {
    const p = prev.get(word) || 0;
    return { word, count, prev: p, delta: p ? (count - p) / p : null };
  }).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
  return out.slice(0, n);
}

export function topicClusters(rows, burstThreshold = 2.0) {
  const topics = [...new Set(rows.map((r) => r.topic))].sort();
  return topics.map((topic) => {
    const rs = rows.filter((r) => r.topic === topic);
    const series = dailySeries(rs);
    const burstMax = series.reduce((m, d) => Math.max(m, d.burstIndex), 0);
    const ei = emotionIndex(rs);
    const alert = burstMax >= burstThreshold ? "爆发" : ei <= -0.2 ? "负面" : "常态";
    return { topic, total: rs.length, emotionIndex: Number(ei.toFixed(4)), burstMax: Number(burstMax.toFixed(2)), alert, peakDay: series.reduce((m, d) => (d.burstIndex > m.burstIndex ? d : m), series[0]).day };
  }).sort((a, b) => b.total - a.total || a.topic.localeCompare(b.topic));
}

export function platformStats(rows) {
  return [...new Set(rows.map((r) => r.platform))].sort().map((platform) => {
    const rs = rows.filter((r) => r.platform === platform);
    return { platform, total: rs.length, emotionIndex: Number(emotionIndex(rs).toFixed(4)),
      engagement: Number((rs.reduce((a, r) => a + r.likes + r.reposts, 0) / rs.length).toFixed(1)) };
  }).sort((a, b) => b.total - a.total);
}

export function alertDays(rows, burstThreshold = 2.0) {
  return dailySeries(rows).filter((d) => d.burstIndex >= burstThreshold || d.emotionIndex <= -0.25)
    .map((d) => ({ day: d.day, burstIndex: Number(d.burstIndex.toFixed(2)), emotionIndex: Number(d.emotionIndex.toFixed(4)),
      level: d.burstIndex >= burstThreshold ? "爆发" : "负面" }));
}

export function filterRows(rows, q = {}) {
  const { from, to, platforms, topics, keyword } = q;
  return rows.filter((r) => (!from || r.day >= from) && (!to || r.day <= to)
    && (!platforms || !platforms.length || platforms.includes(r.platform))
    && (!topics || !topics.length || topics.includes(r.topic))
    && (!keyword || r.keywords.includes(keyword)));
}

export function windowDays(rows, n) {
  const days = [...new Set(rows.map((r) => r.day))].sort();
  const keep = new Set(days.slice(Math.max(0, days.length - n)));
  return rows.filter((r) => keep.has(r.day));
}
