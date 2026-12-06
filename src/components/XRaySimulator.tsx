import React, { useState } from 'react';
import { AlertTriangle, Check, CheckCircle2, Chrome, Copy, Download, Eye, Globe, ShieldAlert } from 'lucide-react';
import { XRayDemoPage, XRayResult } from '../types';

interface XRaySimulatorProps {
  demoPages: XRayDemoPage[];
}

export const XRaySimulator: React.FC<XRaySimulatorProps> = ({ demoPages }) => {
  const [selectedId, setSelectedId] = useState(demoPages[0]?.id || '');
  const activePage = demoPages.find((p) => p.id === selectedId) || demoPages[0];
  const [customTitle, setCustomTitle] = useState(activePage?.siteName || '小米汽车官网 · SU7');
  const [customClaims, setCustomClaims] = useState((activePage?.claims || []).join('\n'));
  const [loading, setLoading] = useState(false);
  const [scanError, setScanError] = useState('');
  const [copiedOrigin, setCopiedOrigin] = useState(false);
  const [result, setResult] = useState<XRayResult | null>(null);

  const serverOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3001';

  const handleCopyOrigin = async () => {
    try {
      await navigator.clipboard.writeText(serverOrigin);
      setCopiedOrigin(true);
      setTimeout(() => setCopiedOrigin(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const runScan = async (overrideTitle?: string, overrideClaims?: string, overrideUrl?: string) => {
    const targetTitle = overrideTitle ?? customTitle;
    const targetClaims = overrideClaims ?? customClaims;
    const targetUrl = overrideUrl ?? (activePage?.url || 'https://example.com');
    setLoading(true);
    setScanError('');
    try {
      const res = await fetch('/api/xray', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pageTitle: targetTitle,
          pageUrl: targetUrl,
          claims: targetClaims.split('\n').map((s) => s.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data?.error || '照妖镜解析服务暂不可用');
      }
      setResult(data.result);
    } catch (err: unknown) {
      setScanError(err instanceof Error ? err.message : '网络请求异常');
    } finally {
      setLoading(false);
    }
  };

  const selectPreset = (page: XRayDemoPage) => {
    setSelectedId(page.id);
    setCustomTitle(page.siteName);
    const claimsText = page.claims.join('\n');
    setCustomClaims(claimsText);
    runScan(page.siteName, claimsText, page.url);
  };

  React.useEffect(() => {
    if (demoPages.length > 0 && !selectedId) {
      const first = demoPages[0];
      setSelectedId(first.id);
      setCustomTitle(first.siteName);
      const claimsText = first.claims.join('\n');
      setCustomClaims(claimsText);
      runScan(first.siteName, claimsText, first.url);
    } else if (activePage && !result && !loading) {
      runScan();
    }
  }, [demoPages]);

  return (
    <div className="xray-wrap">
      <section className="panel xray-banner-card">
        <div className="xray-top">
          <div>
            <h3>
              <Eye size={18} /> 网页「照妖镜」实验室 & Chrome 侧边栏扩展
            </h3>
            <p className="panel-sub">
              用户在逛品牌官网、电商商品页或 GitHub 主页时，无需切换网站——自动抓取页面宣传大字并现场批注知乎实测真相。
            </p>
          </div>
          <div className="chrome-pill">
            <Chrome size={15} /> 已内置 Manifest V3 插件：<code>chrome-extension/</code>
          </div>
        </div>

        <div className="xray-sync-bar">
          <span>
            Chrome 插件联动服务地址：<code>{serverOrigin}</code>（下载解压后在 <code>chrome://extensions</code> 加载即可在任意网页打假）
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a
              href="/chrome-extension.zip"
              download="zhihu-xray-chrome-extension.zip"
              className="btn-secondary"
              style={{ textDecoration: 'none' }}
            >
              <Download size={14} /> 一键下载 Chrome 插件 (.zip)
            </a>
            <button type="button" className="btn-secondary" onClick={handleCopyOrigin}>
              {copiedOrigin ? <Check size={14} /> : <Copy size={14} />}
              {copiedOrigin ? '已复制接口地址' : '复制给 Chrome 插件使用'}
            </button>
          </div>
        </div>

        <div className="preset-row" style={{ marginTop: 12 }}>
          <span className="preset-label">模拟打开真实官网：</span>
          {demoPages.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`preset-chip ${selectedId === p.id ? 'active' : ''}`}
              onClick={() => selectPreset(p)}
            >
              <Globe size={12} /> {p.siteName}
            </button>
          ))}
        </div>
      </section>

      <div className="xray-grid">
        {/* 左侧：模拟目标网页 DOM 宣传文 */}
        <section className="panel">
          <div className="panel-header">
            <h3>1. 目标商业官网宣传文案（DOM 抓取模拟）</h3>
            <span className="panel-sub">可自由修改下方宣传语，点击「一键照妖镜扫描」体验划线打假</span>
          </div>

          <input
            type="text"
            className="xray-title-input"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="网页标题（用于自动识别品牌/产品）"
          />
          <textarea
            className="xray-textarea"
            rows={6}
            value={customClaims}
            onChange={(e) => setCustomClaims(e.target.value)}
            placeholder="每行输入一条官网宣传卖点..."
          />
          <button type="button" className="btn-primary" onClick={() => runScan()} disabled={loading}>
            <Eye size={16} /> {loading ? '正在透视网页文案...' : '一键照妖镜扫描'}
          </button>
          {scanError && (
            <div className="error-banner" style={{ marginTop: 10 }}>
              <AlertTriangle size={16} />
              <span>{scanError}</span>
            </div>
          )}
        </section>

        {/* 右侧：实时注入批注效果 */}
        <section className="panel">
          <div className="panel-header">
            <h3>2. 原网页实时打假批注预览</h3>
            {result && (
              <span className="panel-sub">
                已识别标的：<strong>{result.matchedQuery}</strong> · 吹水指数 {result.hypeGapIndex}/100
                {result.trustAnalysis ? ` · 样本可信度 ${result.trustAnalysis.overallTrustScore}/100` : ''}
              </span>
            )}
          </div>

          {!result ? (
            <div className="empty-box">点击左侧「一键照妖镜扫描」，查看知乎实测如何现场批注官网宣传文案</div>
          ) : (
            <div className="xray-annotations">
              {result.annotations.map((ann, idx) => {
                const isDanger = ann.verdict === 'exaggerated' || ann.verdict === 'hidden_flaw';
                return (
                  <div key={idx} className={`xray-line ${isDanger ? 'is-danger' : 'is-safe'}`}>
                    <div className="xray-claim-row">
                      <span className={isDanger ? 'strike-claim' : 'safe-claim'}>
                        {ann.claimText}
                      </span>
                      <span className={`xray-badge ${isDanger ? 'danger' : 'safe'}`}>
                        {isDanger ? (
                          <>
                            <ShieldAlert size={13} /> 知乎打假批注
                          </>
                        ) : ann.verdict === 'verified' ? (
                          <>
                            <CheckCircle2 size={13} /> 实测核验属实
                          </>
                        ) : (
                          <>
                            <AlertTriangle size={13} /> 观点分化提醒
                          </>
                        )}
                      </span>
                    </div>
                    <div className="xray-counter-box">
                      <strong>{ann.dimension}：</strong>
                      {ann.zhihuCounter}
                      <div className="xray-meta">
                        来自 {ann.author}（{ann.voteUpCount} 赞同 · {ann.evidenceCount} 篇实测支撑）
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
