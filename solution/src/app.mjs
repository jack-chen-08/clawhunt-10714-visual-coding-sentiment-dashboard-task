// 交互层：状态 → 指标 → SVG；所有按钮/滑杆只改 state 再 render（单一数据流）。
import { parseCsv, filterRows, windowDays, emotionIndex, topKeywords, topicClusters, platformStats, alertDays, dailySeries } from "./metrics.mjs";
import { stackedArea, barList, esc } from "./charts.mjs";

const DATA_URL = "../inputs/数据/舆情监测_3000条.csv";

export const state = { days: 30, platform: "", topic: "", burst: 2.0, rows: [], view: [] };

export function apply() {
  let v = filterRows(state.rows, { platforms: state.platform ? [state.platform] : [], topics: state.topic ? [state.topic] : [] });
  v = windowDays(v, state.days);
  state.view = v;
  return v;
}

export function kpis(v) {
  const series = dailySeries(v);
  const burstMax = series.reduce((m, d) => Math.max(m, d.burstIndex), 0);
  const negShare = v.length ? v.filter((r) => r.sentiment < -0.2).length / v.length : 0;
  return [
    ["样本条数", v.length.toLocaleString()],
    ["情绪指数", emotionIndex(v).toFixed(3)],
    ["负面占比", (negShare * 100).toFixed(1) + "%"],
    ["最高爆发指数", burstMax.toFixed(2)],
  ];
}

export function render(root) {
  const v = apply();
  const series = dailySeries(v);
  const kw = topKeywords(v, 10);
  const clusters = topicClusters(v, state.burst);
  const plats = platformStats(v);
  const alerts = alertDays(v, state.burst);
  root.innerHTML = `
    <section class="kpis" aria-label="关键指标">
      ${kpis(v).map(([k, val]) => `<div class="kpi"><div class="k">${k}</div><div class="v">${val}</div></div>`).join("")}
    </section>
    <section class="grid">
      <div class="card wide"><h3>时间线</h3>${stackedArea(series)}</div>
      <div class="card"><h3>热词 Top10</h3>${barList(kw, { label: (x) => x.word, value: (x) => x.count })}</div>
      <div class="card"><h3>平台分布</h3>${barList(plats, { label: (x) => x.platform, value: (x) => x.total })}</div>
      <div class="card wide"><h3>主题事件聚类</h3><table><thead><tr><th>主题</th><th>条数</th><th>情绪指数</th><th>最高爆发</th><th>峰值日</th><th>状态</th></tr></thead>
        <tbody>${clusters.map((c) => `<tr><td>${esc(c.topic)}</td><td>${c.total}</td><td>${c.emotionIndex.toFixed(3)}</td><td>${c.burstMax}</td><td>${c.peakDay.slice(5)}</td>
          <td><span class="badge ${c.alert === "爆发" ? "red" : c.alert === "负面" ? "amber" : "grey"}">${c.alert}</span></td></tr>`).join("")}</tbody></table></div>
      <div class="card wide"><h3>预警日（阈值 爆发≥${state.burst.toFixed(1)} / 情绪≤-0.25）</h3>
        ${alerts.length ? `<ul class="alerts">${alerts.map((a) => `<li><b>${a.day}</b> 爆发指数 ${a.burstIndex} · 情绪 ${a.emotionIndex} <span class="badge ${a.level === "爆发" ? "red" : "amber"}">${a.level}</span></li>`).join("")}</ul>`
          : `<p class="muted">当前条件下无预警日。</p>`}</div>
    </section>`;
  document.getElementById("rangeLabel").textContent = `近 ${state.days} 天`;
  document.getElementById("countLabel").textContent = `筛选后 ${v.length} 条`;
}

export async function boot() {
  const res = await fetch(DATA_URL);
  state.rows = parseCsv(await res.text());
  const platforms = [...new Set(state.rows.map((r) => r.platform))].sort();
  const topics = [...new Set(state.rows.map((r) => r.topic))].sort();
  document.getElementById("platform").innerHTML = `<option value="">全部平台</option>` + platforms.map((p) => `<option>${p}</option>`).join("");
  document.getElementById("topic").innerHTML = `<option value="">全部主题</option>` + topics.map((p) => `<option>${p}</option>`).join("");
  document.querySelectorAll("[data-days]").forEach((b) => b.addEventListener("click", () => {
    state.days = Number(b.dataset.days);
    document.querySelectorAll("[data-days]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    render(document.getElementById("app"));
  }));
  document.getElementById("platform").addEventListener("change", (e) => { state.platform = e.target.value; render(document.getElementById("app")); });
  document.getElementById("topic").addEventListener("change", (e) => { state.topic = e.target.value; render(document.getElementById("app")); });
  document.getElementById("burst").addEventListener("input", (e) => { state.burst = Number(e.target.value); render(document.getElementById("app")); });
  document.getElementById("export").addEventListener("click", exportCsv);
  render(document.getElementById("app"));
  window.__dash = { state, apply, render: () => render(document.getElementById("app")), metrics: { emotionIndex, topKeywords, topicClusters, platformStats, alertDays, dailySeries } };
}

export function toCsv(rows) {
  const head = ["id", "ts", "platform", "topic", "sentiment", "keywords", "region"];
  return [head.join(","), ...rows.map((r) => [r.id, r.ts, r.platform, r.topic, r.sentiment, r.keywords.join("|"), r.region].join(","))].join("\n");
}

function exportCsv() {
  const blob = new Blob([toCsv(state.view)], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `舆情监测_筛选导出_${state.days}天.csv`;
  a.click();
}

// 入口：仅在浏览器里自启（node:test 只 import 纯函数，不触发 DOM）。
if (typeof document !== "undefined" && document.getElementById("app")) {
  boot().catch((e) => { document.getElementById("app").textContent = "载入失败: " + e.message; });
}
