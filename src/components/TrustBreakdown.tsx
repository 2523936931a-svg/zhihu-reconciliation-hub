import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Cpu, ShieldAlert, ShieldCheck } from 'lucide-react';
import { TrustAnalysis } from '../types';

interface TrustBreakdownProps {
  analysis?: TrustAnalysis;
}

export const TrustBreakdown: React.FC<TrustBreakdownProps> = ({ analysis }) => {
  const [expanded, setExpanded] = useState(true);
  if (!analysis) return null;

  return (
    <section className="panel trust-panel">
      <div className="trust-head" onClick={() => setExpanded((v) => !v)} style={{ cursor: 'pointer' }}>
        <div className="trust-title-wrap">
          <div className="trust-icon">
            <Cpu size={18} />
          </div>
          <div>
            <h3>可解释「反水军与情绪反转引擎」透视仪</h3>
            <p className="panel-sub">{analysis.formulaSummary}</p>
          </div>
        </div>

        <div className="trust-summary-pills">
          <span className="trust-pill blue">
            <ShieldCheck size={13} /> 样本可信度 {analysis.overallTrustScore} 分
          </span>
          {analysis.inversionCount > 0 && (
            <span className="trust-pill amber">
              评论区反转 {analysis.inversionCount} 处
            </span>
          )}
          {analysis.shillWarningCount > 0 && (
            <span className="trust-pill red">
              <ShieldAlert size={13} /> 疑似异常赞评 {analysis.shillWarningCount} 篇
            </span>
          )}
          <span className="trust-toggle">
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </span>
        </div>
      </div>

      {expanded && (
        <div className="trust-factors-grid">
          {analysis.factors.map((f) => (
            <div key={f.name} className="trust-factor-card">
              <div className="tf-top">
                <span className="tf-name">
                  {f.name} <small>权重 {f.weight}</small>
                </span>
                <strong className="tf-score">{f.score}</strong>
              </div>
              <div className="score-bar-track">
                <div
                  className="score-bar-fill primary"
                  style={{ width: `${Math.min(100, Math.max(0, f.score))}%` }}
                />
              </div>
              <p className="tf-desc">{f.explanation}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
