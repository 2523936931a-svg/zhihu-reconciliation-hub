import React, { useState } from 'react';
import { Gavel, MessageSquareQuote, Send, ShieldAlert, Sparkles, ThumbsUp } from 'lucide-react';
import { ReconciliationReport, TribunalRound } from '../types';

interface TribunalViewProps {
  report: ReconciliationReport;
}

interface CustomInterjection {
  question: string;
  advocateSpeech: string;
  challengerSpeech: string;
  judgeRuling: string;
}

const RoleAvatar: React.FC<{ variant: 'advocate' | 'challenger' | 'judge' }> = ({ variant }) => {
  if (variant === 'advocate') {
    return (
      <span className="role-avatar advocate" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
          <path d="M3 11l14-6v14L3 13v-2z" />
          <path d="M17 9a4 4 0 0 1 0 6" />
        </svg>
      </span>
    );
  }
  if (variant === 'challenger') {
    return (
      <span className="role-avatar challenger" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
          <path d="M8.5 11.5l1.8 1.8 3.6-3.6" />
        </svg>
      </span>
    );
  }
  return (
    <span className="role-avatar judge" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M12 3v18" />
        <path d="M5 7h14" />
        <path d="M3 14l2-7 2 7a2 2 0 0 1-4 0z" />
        <path d="M17 14l2-7 2 7a2 2 0 0 1-4 0z" />
      </svg>
    </span>
  );
};

export const TribunalView: React.FC<TribunalViewProps> = ({ report }) => {
  const rounds: TribunalRound[] = report.tribunalRounds || [];
  const [activeRound, setActiveRound] = useState<number | 'all'>('all');
  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [interjectError, setInterjectError] = useState('');
  const [interjections, setInterjections] = useState<CustomInterjection[]>([]);

  const visibleRounds =
    activeRound === 'all' ? rounds : rounds.filter((r) => r.round === activeRound);

  const handleInterject = async (customQ?: string) => {
    const q = (customQ ?? question).trim();
    if (!q || loading) return;
    if (!customQ) setQuestion('');
    setLoading(true);
    setInterjectError('');
    try {
      const res = await fetch('/api/tribunal/interject', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report, question: q }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.exchange) {
        throw new Error(data?.error || '法庭连线波动，请稍后重试');
      }
      setInterjections((prev) => [...prev, { question: q, ...data.exchange }]);
    } catch (err: unknown) {
      setInterjectError(err instanceof Error ? err.message : '质询请求异常');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="tribunal-wrap">
      <section className="panel tribunal-hero">
        <div className="tribunal-header">
          <div>
            <h3>
              <Gavel size={18} /> AI 控辩对峙法庭 · 现场质证实录
            </h3>
            <p className="panel-sub">
              拒绝温吞的“各打五十大板”总结！由「官方宣传代表」与「知乎退货质检员」基于真实检索证据逐轮交锋，由裁判官落锤定性。
            </p>
          </div>

          <div className="filter-pills">
            <button
              type="button"
              className={`filter-pill ${activeRound === 'all' ? 'active' : ''}`}
              onClick={() => setActiveRound('all')}
            >
              全庭质证 ({rounds.length}轮)
            </button>
            {rounds.map((r) => (
              <button
                key={r.round}
                type="button"
                className={`filter-pill ${activeRound === r.round ? 'active' : ''}`}
                onClick={() => setActiveRound(r.round)}
              >
                第 {r.round} 轮
              </button>
            ))}
          </div>
        </div>

        <div className="tribunal-rounds">
          {visibleRounds.map((r) => (
            <div key={r.round} className="tribunal-round-card">
              <div className="round-banner">
                <span className="round-index">ROUND 0{r.round}</span>
                <h4>争议焦点：{r.topic}</h4>
              </div>

              <div className="debate-grid">
                <div className="debate-bubble advocate">
                  <div className="role-tag orange">
                    <RoleAvatar variant="advocate" /> {r.advocate.role}
                  </div>
                  <p>{r.advocate.statement}</p>
                </div>

                <div className="debate-bubble challenger">
                  <div className="role-tag blue">
                    <RoleAvatar variant="challenger" /> {r.challenger.role}
                  </div>
                  <p>{r.challenger.statement}</p>
                  {r.challenger.citation && (
                    <div className="debate-cite">
                      <span>
                        <ThumbsUp size={11} /> {r.challenger.citation.voteUpCount} 赞同 ·{' '}
                        {r.challenger.citation.author}
                      </span>
                      {r.challenger.citation.topComments?.[0] && (
                        <div className="debate-comment">
                          <MessageSquareQuote size={12} /> {r.challenger.citation.topComments[0]}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="judge-ruling">
                <RoleAvatar variant="judge" />
                <strong>{r.judge.role}：</strong>
                <span>{r.judge.ruling}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 用户亲自插话质询 */}
      <section className="panel">
        <div className="panel-header">
          <h3>
            <Sparkles size={17} /> 陪审团席 · 我要当庭插话质询
          </h3>
          <span className="panel-sub">输入你的尖锐顾虑，让官方代表与知乎质检员围绕你的痛点现场交锋一轮</span>
        </div>

        {report.followupPresets && report.followupPresets.length > 0 && (
          <div className="followup-presets">
            {report.followupPresets.map((pq) => (
              <button
                key={pq}
                type="button"
                className="followup-chip"
                onClick={() => handleInterject(pq)}
              >
                {pq}
              </button>
            ))}
          </div>
        )}

        <form
          className="followup-form"
          onSubmit={(e) => {
            e.preventDefault();
            handleInterject();
          }}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={`向控辩双方发问，例如：关于「${report.query}」，如果我非常在意长期成本会怎样？`}
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            <Send size={15} /> {loading ? '交锋生成中...' : '发起质询'}
          </button>
        </form>

        {interjectError && (
          <div className="error-banner" style={{ marginTop: 12 }}>
            <ShieldAlert size={16} />
            <span>{interjectError}</span>
          </div>
        )}

        {interjections.length > 0 && (
          <div className="interjection-list">
            {interjections.map((item, idx) => (
              <div key={idx} className="tribunal-round-card is-interjection">
                <div className="round-banner">
                  <span className="round-index">陪审团插话</span>
                  <h4>“{item.question}”</h4>
                </div>
                <div className="debate-grid">
                  <div className="debate-bubble advocate">
                    <div className="role-tag orange">
                      <RoleAvatar variant="advocate" /> 官方代表回应
                    </div>
                    <p>{item.advocateSpeech}</p>
                  </div>
                  <div className="debate-bubble challenger">
                    <div className="role-tag blue">
                      <RoleAvatar variant="challenger" /> 知乎质检员反驳
                    </div>
                    <p>{item.challengerSpeech}</p>
                  </div>
                </div>
                <div className="judge-ruling">
                  <RoleAvatar variant="judge" />
                  <strong>裁判官落锤：</strong>
                  <span>{item.judgeRuling}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
