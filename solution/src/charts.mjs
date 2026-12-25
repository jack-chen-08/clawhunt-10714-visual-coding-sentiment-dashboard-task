// 手写 SVG 渲染（零依赖）：堆叠面积、横向条、热力色阶。
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const COLORS = { pos: "#2f9e6e", neu: "#b8c2cc", neg: "#c94f4f" };

export function stackedArea(series, { w = 720, h = 220, pad = 34 } = {}) {
  const max = Math.max(1, ...series.map((d) => d.total));
  const bw = (w - pad * 2) / Math.max(1, series.length);
  const y = (v) => h - pad - (v / max) * (h - pad * 2);
  let dPos = "", dNeu = "", dNeg = "";
  series.forEach((d, i) => {
    const x = pad + i * bw, x2 = x + bw;
    const y0 = y(0), yPos = y(d.pos), yNeu = y(d.pos + d.neu), yNeg = y(d.total);
    dPos += `${i ? "L" : "M"}${x.toFixed(1)},${y0.toFixed(1)}L${x.toFixed(1)},${yPos.toFixed(1)}L${x2.toFixed(1)},${yPos.toFixed(1)}L${x2.toFixed(1)},${y0.toFixed(1)}Z`;
    dNeu += `M${x.toFixed(1)},${yPos.toFixed(1)}L${x.toFixed(1)},${yNeu.toFixed(1)}L${x2.toFixed(1)},${yNeu.toFixed(1)}L${x2.toFixed(1)},${yPos.toFixed(1)}Z`;
    dNeg += `M${x.toFixed(1)},${yNeu.toFixed(1)}L${x.toFixed(1)},${yNeg.toFixed(1)}L${x2.toFixed(1)},${yNeg.toFixed(1)}L${x2.toFixed(1)},${yNeu.toFixed(1)}Z`;
  });
  const ticks = [0, 0.5, 1].map((f) => `<line x1="${pad}" x2="${w - pad}" y1="${y(max * f)}" y2="${y(max * f)}" stroke="#e6eaee"/>
    <text x="${pad - 6}" y="${y(max * f) + 4}" text-anchor="end" font-size="10" fill="#7a8794">${Math.round(max * f)}</text>`).join("");
  const labels = series.filter((_, i) => i % Math.ceil(series.length / 6) === 0 || i === series.length - 1)
    .map((d) => `<text x="${(pad + series.indexOf(d) * bw + bw / 2).toFixed(1)}" y="${h - pad + 14}" text-anchor="middle" font-size="10" fill="#7a8794">${d.day.slice(5)}</text>`).join("");
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="每日舆情情绪堆叠面积图" class="chart">
    ${ticks}<path d="${dPos}" fill="${COLORS.pos}" opacity=".85"/><path d="${dNeu}" fill="${COLORS.neu}" opacity=".85"/>
    <path d="${dNeg}" fill="${COLORS.neg}" opacity=".85"/>${labels}
    <text x="${pad}" y="14" font-size="11" fill="#44515e">每日条数（正/中/负 堆叠）</text>
    <g font-size="10" fill="#5c6b78">${[["pos", "正面"], ["neu", "中性"], ["neg", "负面"]].map(([k, t], i) =>
      `<rect x="${w - pad - 150 + i * 50}" y="5" width="9" height="9" rx="2" fill="${COLORS[k]}"/><text x="${w - pad - 138 + i * 50}" y="14">${t}</text>`).join("")}</g></svg>`;
}

export function barList(items, { w = 340, rowH = 22, label = (x) => x.word, value = (x) => x.count } = {}) {
  const max = Math.max(1, ...items.map(value));
  const h = items.length * rowH + 8;
  const bars = items.map((it, i) => {
    const bw = ((w - 120) * value(it)) / max;
    return `<g transform="translate(0,${i * rowH + 4})">
      <text x="0" y="14" font-size="11" fill="#24303b">${esc(label(it))}</text>
      <rect x="76" y="3" width="${bw.toFixed(1)}" height="12" rx="3" fill="#4a7fd0"/>
      <text x="${(80 + bw).toFixed(1)}" y="14" font-size="10" fill="#5c6b78">${value(it)}</text></g>`;
  }).join("");
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="横向条形图" class="chart">${bars}</svg>`;
}

export function heat(v, lo = -1, hi = 1) {
  const t = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  const r = Math.round(201 + (47 - 201) * t), b = Math.round(79 + (110 - 79) * t), g = Math.round(79 + (158 - 79) * t);
  return `rgb(${r},${g},${b})`;
}
