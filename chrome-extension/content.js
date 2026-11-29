/**
 * 网页照妖镜内容脚本工具函数（供参考或 Content Script 静态注入使用）
 * 注：遵循标准浏览器脚本规范，不使用 ES Module export 语句
 */

function zhihuXrayExtractClaimsFromPage() {
  const selectors = 'h1, h2, h3, [class*="hero"] p, [class*="title"], [class*="desc"], li';
  const nodes = Array.from(document.querySelectorAll(selectors));
  const seen = new Set();
  const claims = [];

  for (const el of nodes) {
    const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
    if (text.length >= 8 && text.length <= 140 && !seen.has(text)) {
      seen.add(text);
      claims.push(text);
    }
    if (claims.length >= 12) break;
  }

  return {
    pageTitle: document.title,
    pageUrl: window.location.href,
    claims,
  };
}

function zhihuXrayHighlightClaimsOnPage(annotations = []) {
  document.querySelectorAll('.zhihu-xray-badge').forEach((el) => el.remove());

  const nodes = Array.from(document.querySelectorAll('h1, h2, h3, p, li'));
  for (const ann of annotations) {
    const targetNode = nodes.find((el) => {
      const txt = (el.innerText || '').replace(/\s+/g, ' ').trim();
      return txt && (txt.includes(ann.claimText.slice(0, 14)) || ann.claimText.includes(txt.slice(0, 14)));
    });

    if (targetNode && !targetNode.querySelector('.zhihu-xray-badge')) {
      const badge = document.createElement('span');
      badge.className = 'zhihu-xray-badge';
      const isAlert = ann.verdict === 'exaggerated' || ann.verdict === 'hidden_flaw';
      badge.style.cssText = [
        'display:inline-flex',
        'align-items:center',
        'margin-left:8px',
        'padding:2px 8px',
        'border-radius:6px',
        'font-size:12px',
        'font-weight:700',
        'vertical-align:middle',
        `background:${isAlert ? '#fee2e2' : '#eff6ff'}`,
        `color:${isAlert ? '#dc2626' : '#0066ff'}`,
        `border:1px solid ${isAlert ? '#fca5a5' : '#93c5fd'}`,
      ].join(';');
      badge.textContent = isAlert
        ? `⚠️ 知乎实测预警：${ann.zhihuCounter.slice(0, 38)}...`
        : `✓ 知乎核验：${ann.zhihuCounter.slice(0, 32)}...`;
      badge.title = `${ann.dimension} — ${ann.zhihuCounter}`;
      targetNode.appendChild(badge);
    }
  }
}

window.__zhihuXrayTools = {
  extractClaimsFromPage: zhihuXrayExtractClaimsFromPage,
  highlightClaimsOnPage: zhihuXrayHighlightClaimsOnPage,
};
