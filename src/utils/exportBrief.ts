import { ReconciliationReport, VerdictType } from '../types';

const VERDICT_LABEL: Record<VerdictType, string> = {
  verified: '实测一致',
  exaggerated: '营销夸大',
  disputed: '观点分化',
  hidden_flaw: '隐藏暗坑',
};

export function generateMarkdownBrief(report: ReconciliationReport): string {
  const lines: string[] = [];
  lines.push(`# 【知乎对账局】${report.query} — 决策简报`);
  lines.push('');
  lines.push(`- **所属分类**：${report.category}`);
  lines.push(`- **综合推荐指数**：${report.overview.verdictScore} / 100`);
  lines.push(`- **营销吹水指数**：${report.overview.hypeGapIndex} / 100`);
  lines.push(`- **核心定性**：${report.overview.verdictBadge}`);
  lines.push(`- **生成时间**：${new Date(report.generatedAt).toLocaleString('zh-CN')}`);
  lines.push('');
  lines.push(`> ${report.overview.summary}`);
  lines.push('');
  lines.push('## 一、全网官方口径 vs 知乎实测对账矩阵');
  lines.push('');
  lines.push('| 维度 | 结论 | 官方/全网宣传 | 知乎一线实测 |');
  lines.push('| :--- | :---: | :--- | :--- |');
  for (const item of report.reconciliationMatrix) {
    lines.push(
      `| ${item.dimension} | **${VERDICT_LABEL[item.verdict]}** | ${item.officialClaim.replace(/\|/g, '｜')} | ${item.zhihuReality.replace(/\|/g, '｜')} |`
    );
  }
  lines.push('');
  lines.push('## 二、暗坑预警与人群画像');
  lines.push('');
  lines.push('### 已知缺陷（高频踩坑）');
  report.pitfalls.knownFlaws.forEach((f, i) => lines.push(`${i + 1}. ${f}`));
  lines.push('');
  lines.push('### 营销夸大点');
  report.pitfalls.marketingHypes.forEach((h, i) => lines.push(`${i + 1}. ${h}`));
  lines.push('');
  lines.push('### 适用人群 / 场景');
  report.pitfalls.suitableFor.forEach((s) => lines.push(`- ✅ ${s}`));
  lines.push('');
  lines.push('### 劝退人群 / 场景');
  report.pitfalls.notSuitableFor.forEach((n) => lines.push(`- ❌ ${n}`));
  lines.push('');

  if (report.alternatives?.length) {
    lines.push('## 三、高性价比替代方案');
    report.alternatives.forEach((alt) => {
      lines.push(`- **${alt.name}**：${alt.reason}`);
    });
    lines.push('');
  }

  lines.push('---');
  lines.push('*本报告由「知乎对账局」（知乎黑客松 S3 参赛作品）基于全网事实与知乎实测自动生成*');
  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType = 'text/markdown;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateStandaloneHtml(report: ReconciliationReport): string {
  const rows = report.reconciliationMatrix
    .map(
      (item) => `
      <tr>
        <td><strong>${escapeHtml(item.dimension)}</strong></td>
        <td><span class="badge badge-${item.verdict}">${VERDICT_LABEL[item.verdict]}</span></td>
        <td>${escapeHtml(item.officialClaim)}</td>
        <td>${escapeHtml(item.zhihuReality)}</td>
      </tr>`
    )
    .join('');

  const bars = report.radarScores
    .map(
      (r) => `
      <div class="bar-item">
        <div class="bar-head"><span>${escapeHtml(r.dimension)}</span><span>官方 ${r.officialScore} vs 知乎 ${r.zhihuScore}</span></div>
        <div class="bar-track"><div class="bar-fill-off" style="width:${r.officialScore}%"></div></div>
        <div class="bar-track"><div class="bar-fill-zh" style="width:${r.zhihuScore}%"></div></div>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>知乎对账局 · ${escapeHtml(report.query)} 决策简报</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; background: #f4f7fb; color: #0f172a; margin: 0; padding: 32px 16px; line-height: 1.6; }
  .wrap { max-width: 960px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 32px; box-shadow: 0 8px 30px rgba(15, 23, 42, 0.06); }
  h1 { margin-top: 0; font-size: 26px; }
  .meta { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; font-size: 13px; }
  .pill { background: #eff6ff; color: #0066ff; padding: 4px 12px; border-radius: 999px; font-weight: 600; }
  .pill-warn { background: #fff7ed; color: #ea580c; }
  .summary { background: #f8fafc; border-left: 4px solid #0066ff; padding: 14px 18px; border-radius: 8px; margin-bottom: 24px; }
  .bars { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; margin-bottom: 24px; }
  .bar-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 12px; font-size: 13px; }
  .bar-head { display: flex; justify-content: space-between; font-weight: 600; margin-bottom: 6px; }
  .bar-track { height: 7px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin-bottom: 4px; }
  .bar-fill-off { height: 100%; background: #fb923c; }
  .bar-fill-zh { height: 100%; background: #0066ff; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 24px; font-size: 14px; }
  th, td { border: 1px solid #e2e8f0; padding: 12px; text-align: left; vertical-align: top; }
  th { background: #f1f5f9; font-weight: 600; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 12px; font-weight: 600; white-space: nowrap; }
  .badge-verified { background: #dcfce7; color: #166534; }
  .badge-exaggerated { background: #ffedd5; color: #9a3412; }
  .badge-disputed { background: #dbeafe; color: #1e40af; }
  .badge-hidden_flaw { background: #fee2e2; color: #991b1b; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
  .card { background: #f8fafc; border-radius: 12px; padding: 16px; border: 1px solid #e2e8f0; }
  .card h3 { margin-top: 0; font-size: 16px; }
  ul { padding-left: 20px; margin: 0; }
  li { margin-bottom: 6px; }
</style>
</head>
<body>
  <div class="wrap">
    <h1>【知乎对账局】${escapeHtml(report.query)}</h1>
    <div class="meta">
      <span class="pill">${escapeHtml(report.category)}</span>
      <span class="pill">推荐指数 ${report.overview.verdictScore}/100</span>
      <span class="pill pill-warn">吹水指数 ${report.overview.hypeGapIndex}/100</span>
    </div>
    <div class="summary">
      <strong>${escapeHtml(report.overview.verdictBadge)}</strong><br />
      ${escapeHtml(report.overview.summary)}
    </div>
    <h2>维度预期差（橙：官方宣传 / 蓝：知乎实测）</h2>
    <div class="bars">${bars}</div>
    <h2>双向对账矩阵</h2>
    <table>
      <thead><tr><th>维度</th><th>结论</th><th>官方/全网宣传</th><th>知乎一线实测</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="grid">
      <div class="card"><h3>已知缺陷</h3><ul>${report.pitfalls.knownFlaws.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
      <div class="card"><h3>营销夸大点</h3><ul>${report.pitfalls.marketingHypes.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
      <div class="card"><h3>适用人群</h3><ul>${report.pitfalls.suitableFor.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
      <div class="card"><h3>劝退人群</h3><ul>${report.pitfalls.notSuitableFor.map((x) => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>
    </div>
  </div>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
