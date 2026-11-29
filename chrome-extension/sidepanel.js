const scanBtn = document.getElementById('scanBtn');
const apiBaseInput = document.getElementById('apiBase');
const statusBox = document.getElementById('statusBox');
const resultRoot = document.getElementById('resultRoot');

const SAVED_API_KEY = 'zhihu_xray_api_base';
try {
  const saved = localStorage.getItem(SAVED_API_KEY);
  if (saved) apiBaseInput.value = saved;
} catch {}

apiBaseInput.addEventListener('change', () => {
  try {
    localStorage.setItem(SAVED_API_KEY, apiBaseInput.value.trim() || 'http://localhost:3001');
  } catch {}
});

function escapeHtml(s = '') {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

scanBtn.addEventListener('click', async () => {
  statusBox.textContent = '正在读取当前网页文案并与知乎实测对账...';
  resultRoot.innerHTML = '';

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab?.id) throw new Error('未找到活动标签页');

    const [{ result: pageData }] = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => {
        const nodes = Array.from(document.querySelectorAll('h1, h2, h3, p, li'));
        const seen = new Set();
        const claims = [];
        for (const el of nodes) {
          const text = (el.innerText || '').replace(/\s+/g, ' ').trim();
          if (text.length >= 8 && text.length <= 130 && !seen.has(text)) {
            seen.add(text);
            claims.push(text);
          }
          if (claims.length >= 8) break;
        }
        return { pageTitle: document.title, pageUrl: location.href, claims };
      },
    });

    const base = apiBaseInput.value.replace(/\/+$/, '');
    const res = await fetch(`${base}/api/xray`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pageData),
    });
    const json = await res.json();
    if (!res.ok || !json.ok) throw new Error(json.error || '对账服务返回异常');

    const data = json.result;
    statusBox.textContent = `已识别标的：${data.matchedQuery}（${data.category}），并已将批注注入原网页！`;

    // 注入网页划线批注
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [data.annotations || []],
      func: (annotations) => {
        document.querySelectorAll('.zhihu-xray-badge').forEach((el) => el.remove());
        const nodes = Array.from(document.querySelectorAll('h1, h2, h3, p, li'));
        for (const ann of annotations) {
          const target = nodes.find((el) => {
            const txt = (el.innerText || '').replace(/\s+/g, ' ').trim();
            return txt && (txt.includes(ann.claimText.slice(0, 14)) || ann.claimText.includes(txt.slice(0, 14)));
          });
          if (target && !target.querySelector('.zhihu-xray-badge')) {
            const badge = document.createElement('span');
            badge.className = 'zhihu-xray-badge';
            const isAlert = ann.verdict === 'exaggerated' || ann.verdict === 'hidden_flaw';
            badge.style.cssText = `display:inline-block;margin-left:8px;padding:2px 8px;border-radius:6px;font-size:12px;font-weight:700;background:${isAlert ? '#fee2e2' : '#eff6ff'};color:${isAlert ? '#dc2626' : '#0066ff'};border:1px solid ${isAlert ? '#fca5a5' : '#93c5fd'};`;
            badge.textContent = isAlert ? `⚠️ 知乎打假：${ann.zhihuCounter.slice(0, 36)}...` : `✓ 知乎核验`;
            target.appendChild(badge);
          }
        }
      },
    });

    const flawsHtml = (data.knownFlaws || [])
      .map((f) => `<li>${escapeHtml(f)}</li>`)
      .join('');
    const annsHtml = (data.annotations || [])
      .map(
        (a) => `
        <div class="ann-item ${a.verdict === 'verified' ? 'verified' : ''}">
          <div class="ann-claim">“${escapeHtml(a.claimText)}”</div>
          <div class="ann-counter"><strong>知乎对账：</strong>${escapeHtml(a.zhihuCounter)}</div>
        </div>`
      )
      .join('');

    const trustScore = data.trustAnalysis?.overallTrustScore;
    const hubUrl = `${base}/?q=${encodeURIComponent(data.matchedQuery)}`;
    resultRoot.innerHTML = `
      <div class="card">
        <strong>${escapeHtml(data.matchedQuery)}</strong>
        <div class="score-row">
          <span class="pill blue">推荐 ${data.verdictScore}</span>
          <span class="pill red">吹水 ${data.hypeGapIndex}</span>
          ${trustScore ? `<span class="pill green">可信 ${trustScore}</span>` : ''}
        </div>
        <div>${escapeHtml(data.verdictBadge)}</div>
        <a href="${escapeHtml(hubUrl)}" target="_blank" rel="noreferrer" class="open-link-btn">打开工作台查看控辩法庭 & TCO 算账 ↗</a>
      </div>
      <div class="card">
        <strong>逐句打假批注</strong>
        <div style="margin-top:8px">${annsHtml}</div>
      </div>
      <div class="card">
        <strong>高频暗坑提醒</strong>
        <ul style="padding-left:18px;margin:6px 0 0">${flawsHtml}</ul>
      </div>
    `;
  } catch (err) {
    statusBox.textContent = `扫描失败：${err.message}`;
  }
});
