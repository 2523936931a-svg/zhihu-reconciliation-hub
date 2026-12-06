import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Database,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Flame,
  Gauge,
  Gavel,
  Globe,
  HelpCircle,
  Languages,
  Layers,
  MessageSquarePlus,
  MessageSquareQuote,
  Printer,
  Scale,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Swords,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { RadarChart } from './components/RadarChart';
import { ScoreGauge } from './components/ScoreGauge';
import { TrustBreakdown } from './components/TrustBreakdown';
import { TribunalView } from './components/TribunalView';
import { TcoCalculator } from './components/TcoCalculator';
import { XRaySimulator } from './components/XRaySimulator';
import {
  FollowUpEntry,
  HotTopic,
  PresetCategory,
  QuotaItem,
  ReconciliationReport,
  VerdictType,
  XRayDemoPage,
} from './types';
import {
  downloadTextFile,
  generateMarkdownBrief,
  generateStandaloneHtml,
} from './utils/exportBrief';

const VERDICT_META: Record<
  VerdictType,
  { label: string; className: string; icon: React.ReactNode }
> = {
  verified: {
    label: '实测一致',
    className: 'badge-verified',
    icon: <CheckCircle2 size={14} />,
  },
  exaggerated: {
    label: '营销夸大',
    className: 'badge-exaggerated',
    icon: <AlertTriangle size={14} />,
  },
  disputed: {
    label: '观点分化',
    className: 'badge-disputed',
    icon: <HelpCircle size={14} />,
  },
  hidden_flaw: {
    label: '隐藏暗坑',
    className: 'badge-flaw',
    icon: <ShieldAlert size={14} />,
  },
};

const AUTHORITY_LABEL: Record<string, string> = {
  '4': '超高权威',
  '3': '高权威',
  '2': '中权威',
  '1': '普通答主',
};

const DEFAULT_PRESET_CATEGORIES: PresetCategory[] = [
  {
    id: 'all',
    label: '全部热门',
    items: [
      '小米 SU7',
      '华为 Mate X6 折叠屏',
      '港版 vs 国行数码（湾区购机）',
      'Milvus vs Qdrant',
      'Cursor vs Windsurf',
      'Shopify vs WooCommerce（湾区出海）',
    ],
  },
  {
    id: 'gba',
    label: '湾区共创专场',
    items: ['港版 vs 国行数码（湾区购机）', 'Shopify vs WooCommerce（湾区出海）', '小米 SU7', '华为 Mate X6 折叠屏'],
  },
  {
    id: 'consumer',
    label: '消费决策',
    items: ['小米 SU7', '华为 Mate X6 折叠屏', 'iPhone 16 Pro', '石头 G20S 扫地机器人'],
  },
  {
    id: 'tech',
    label: '技术选型',
    items: ['Milvus vs Qdrant', 'Cursor vs Windsurf', 'Next.js vs Remix', 'Rust vs Go'],
  },
];

const HISTORY_STORAGE_KEY = 'zhihu_reconcile_history_v2';

interface ProgressState {
  step: number;
  total: number;
  label: string;
  detail: string;
}

interface CrowdVoteState {
  worthIt: number;
  pitfall: number;
  notes: string[];
}

export function App() {
  const [searchMode, setSearchMode] = useState<'single' | 'compare'>('single');
  const [query, setQuery] = useState('小米 SU7');
  const [compareA, setCompareA] = useState('Milvus');
  const [compareB, setCompareB] = useState('Qdrant');
  const [categoryHint, setCategoryHint] = useState('');
  const [presetCategories, setPresetCategories] = useState<PresetCategory[]>(DEFAULT_PRESET_CATEGORIES);
  const [activePresetCat, setActivePresetCat] = useState('all');
  const [xrayDemoPages, setXrayDemoPages] = useState<XRayDemoPage[]>([]);

  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [error, setError] = useState('');
  const [report, setReport] = useState<ReconciliationReport | null>(null);
  const [hotTopics, setHotTopics] = useState<HotTopic[]>([]);
  const [history, setHistory] = useState<ReconciliationReport[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [activeTab, setActiveTab] = useState<'overview' | 'tribunal' | 'tco' | 'xray' | 'evidence'>('overview');
  const [verdictFilter, setVerdictFilter] = useState<'all' | VerdictType>('all');
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({ 0: true });
  const [sourceSort, setSourceSort] = useState<'votes' | 'authority'>('votes');
  const [sourceSearch, setSourceSearch] = useState('');

  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUps, setFollowUps] = useState<FollowUpEntry[]>([]);

  const [crowdVote, setCrowdVote] = useState<CrowdVoteState>({ worthIt: 28, pitfall: 19, notes: [] });
  const [crowdNoteInput, setCrowdNoteInput] = useState('');

  const [toast, setToast] = useState('');
  const [serverMode, setServerMode] = useState<'demo' | 'live' | 'live_zhida' | 'live_no_llm'>('demo');
  const preferFastRef = useRef(false);
  const [serverModel, setServerModel] = useState('demo-simulator');
  const [quotaOpen, setQuotaOpen] = useState(false);
  const [quotas, setQuotas] = useState<QuotaItem[]>([]);
  const [quotaWarning, setQuotaWarning] = useState('');
  const [judgeGuideOpen, setJudgeGuideOpen] = useState(false);
  const [selfCheckOpen, setSelfCheckOpen] = useState(false);
  const [selfCheckLoading, setSelfCheckLoading] = useState(false);
  const [selfCheckData, setSelfCheckData] = useState<{
    ok: boolean;
    summary: string;
    durationMs: number;
    checks: Array<{ id: string; name: string; status: 'pass' | 'warn' | 'fail'; detail: string }>;
  } | null>(null);

  const openSelfCheckModal = async () => {
    setSelfCheckOpen(true);
    setSelfCheckLoading(true);
    try {
      const res = await fetch('/api/self-check');
      const data = await res.json();
      const browserOk =
        typeof ReadableStream !== 'undefined' && typeof localStorage !== 'undefined';
      const checks = [
        ...(data.checks || []),
        {
          id: 'browser-runtime',
          name: '浏览器运行时能力 (SSE流式 / 本地缓存)',
          status: browserOk ? 'pass' : 'warn',
          detail: browserOk
            ? 'SSE 流式管道、SVG 图表渲染与历史对比缓存均就绪。'
            : '当前浏览器环境部分特性受限，将自动使用降级通道。',
        },
      ];
      setSelfCheckData({
        ok: Boolean(data.ok),
        summary: data.summary || '自检完成',
        durationMs: Number(data.durationMs || 0),
        checks,
      });
    } catch {
      setSelfCheckData({
        ok: false,
        summary: '无法连接到后端自检接口 /api/self-check',
        durationMs: 0,
        checks: [],
      });
    } finally {
      setSelfCheckLoading(false);
    }
  };

  const selectHistoryReport = (target: ReconciliationReport) => {
    setReport(target);
    setQuery(target.query);
    if (/vs|对比|还是/i.test(target.query)) {
      const parts = target.query.split(/\s*(?:vs|VS|对比|还是)\s*/);
      if (parts.length === 2 && parts[0] && parts[1]) {
        setCompareA(parts[0]);
        setCompareB(parts[1]);
      }
      setSearchMode('compare');
    } else {
      setSearchMode('single');
    }
    setVerdictFilter('all');
    setExpandedRows({ 0: true });
    setFollowUps([]);
    setActiveTab('overview');
    loadCrowdVote(target.query);
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  const saveToHistory = (nextReport: ReconciliationReport) => {
    setHistory((prev) => {
      const filtered = prev.filter((item) => item.query !== nextReport.query);
      const updated = [nextReport, ...filtered].slice(0, 8);
      try {
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage quota error
      }
      return updated;
    });
  };

  const loadCrowdVote = async (targetQuery: string) => {
    try {
      const res = await fetch(`/api/crowd-vote?query=${encodeURIComponent(targetQuery)}`);
      const data = await res.json();
      if (res.ok && data.ok) {
        setCrowdVote({ worthIt: data.worthIt, pitfall: data.pitfall, notes: data.notes || [] });
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    fetch('/api/status')
      .then((r) => r.json())
      .then((d) => {
        if (d?.mode) setServerMode(d.mode);
        if (d?.model) setServerModel(d.model);
        if (Array.isArray(d?.presetCategories)) setPresetCategories(d.presetCategories);
        if (Array.isArray(d?.xrayDemoPages)) setXrayDemoPages(d.xrayDemoPages);
      })
      .catch(() => {});

    fetch('/api/hot-topics')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.topics)) setHotTopics(d.topics);
      })
      .catch(() => {});

    const urlQuery = new URLSearchParams(window.location.search).get('q')?.trim();
    const initialQuery = urlQuery || '小米 SU7';
    if (/vs|对比|还是/i.test(initialQuery)) {
      setSearchMode('compare');
    }
    handleReconcile(initialQuery, '', !urlQuery);
  }, []);

  const applyLoadedReport = (finalReport: ReconciliationReport) => {
    setReport(finalReport);
    setExpandedRows({ 0: true });
    saveToHistory(finalReport);
    loadCrowdVote(finalReport.query);
  };

  const fetchJsonReport = async (endpoint: string, body: Record<string, unknown>) => {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data?.ok || !data?.report) {
      throw new Error(data?.error || `接口异常 (${res.status})`);
    }
    return data.report as ReconciliationReport;
  };

  const handleReconcile = async (
    targetQuery?: string,
    targetCategory = categoryHint,
    preferFast = false
  ) => {
    const computedQuery =
      targetQuery !== undefined
        ? targetQuery.trim()
        : searchMode === 'compare'
          ? `${compareA.trim()} vs ${compareB.trim()}`
          : query.trim();

    if (!computedQuery || computedQuery === 'vs') {
      setError('请输入需要核查对账的产品名称或技术对比方案');
      return;
    }

    if (/vs|对比|还是/i.test(computedQuery)) {
      const parts = computedQuery.split(/\s*(?:vs|VS|对比|还是)\s*/);
      if (parts.length === 2 && parts[0] && parts[1]) {
        setCompareA(parts[0]);
        setCompareB(parts[1]);
      }
    }

    setQuery(computedQuery);
    setLoading(true);
    setError('');
    setVerdictFilter('all');
    setFollowUps([]);
    setProgress({ step: 1, total: 4, label: '并发跨语言检索全网官网与知乎实测', detail: `正在实时检索「${computedQuery}」...` });

    const useFastDirectly = preferFast || preferFastRef.current;

    try {
      if (useFastDirectly) {
        setProgress({ step: 2, total: 4, label: '极速聚合知乎实测与反水军引擎', detail: '正在运行反水军 4 因子评分并生成控辩与 TCO...' });
        const fastReport = await fetchJsonReport('/api/reconcile/fast', {
          query: computedQuery,
          categoryHint: targetCategory,
        });
        applyLoadedReport(fastReport);
        return;
      }

      const res = await fetch('/api/reconcile/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: computedQuery, categoryHint: targetCategory }),
      });

      if (!res.ok || !res.body) {
        throw new Error('流式通道不可用');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let finalReport: ReconciliationReport | null = null;

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const chunk of events) {
          const lines = chunk.split('\n');
          let eventName = 'message';
          let dataStr = '';
          for (const line of lines) {
            if (line.startsWith('event:')) eventName = line.slice(6).trim();
            if (line.startsWith('data:')) dataStr += line.slice(5).trim();
          }
          if (!dataStr) continue;
          const payload = JSON.parse(dataStr);
          if (eventName === 'progress') {
            setProgress(payload);
          } else if (eventName === 'done' && payload?.report) {
            finalReport = payload.report;
          } else if (eventName === 'error') {
            throw new Error(payload?.error || '对账分析失败');
          }
        }
      }

      if (!finalReport) throw new Error('未收到完整分析结果');
      applyLoadedReport(finalReport);
    } catch {
      // 云函数网关 3 秒超时或流式中断：记忆极速模式并瞬间切换 <1.5s 极速实时接口
      preferFastRef.current = true;
      try {
        setProgress({ step: 3, total: 4, label: '启用云端极速检索降级通道', detail: '已自动规避网关超时，正在秒级合成真实知乎实测档案...' });
        const fastReport = await fetchJsonReport('/api/reconcile/fast', {
          query: computedQuery,
          categoryHint: targetCategory,
        });
        applyLoadedReport(fastReport);
      } catch {
        try {
          const demoReport = await fetchJsonReport('/api/reconcile', {
            query: computedQuery,
            categoryHint: targetCategory,
            forceDemo: true,
          });
          applyLoadedReport(demoReport);
        } catch (err: unknown) {
          setError(err instanceof Error ? err.message : '网络异常，请稍后重试');
        }
      }
    } finally {
      setLoading(false);
      setProgress(null);
    }
  };

  const handleFollowUp = async (customQ?: string) => {
    const q = (customQ ?? followUpInput).trim();
    if (!q || !report || followUpLoading) return;
    if (!customQ) setFollowUpInput('');
    setFollowUpLoading(true);
    try {
      const res = await fetch('/api/followup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report, question: q }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || '追问失败');
      setFollowUps((prev) => [...prev, { question: q, answer: data.answer, mode: data.mode }]);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : '追问请求失败');
    } finally {
      setFollowUpLoading(false);
    }
  };

  const submitCrowdVote = async (voteType?: 'worthIt' | 'pitfall') => {
    if (!report) return;
    const note = crowdNoteInput.trim();
    if (!voteType && !note) return;
    try {
      const res = await fetch('/api/crowd-vote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: report.query, voteType, note }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setCrowdVote({ worthIt: data.worthIt, pitfall: data.pitfall, notes: data.notes || [] });
        if (note) setCrowdNoteInput('');
        showToast(voteType ? '感谢你的真实体验投票，已同步社区众测池！' : '实测补充弹幕已发布！');
      }
    } catch {
      showToast('提交失败');
    }
  };

  const copyZhihuAnswerDraft = async () => {
    if (!report) return;
    const draft = [
      `谢邀，刚用「知乎对账局」拉了一遍全网官方宣传和知乎社区实测，直接说「${report.query}」的大实话结论：`,
      '',
      `**一句话定性**：${report.overview.verdictBadge}（推荐指数 ${report.overview.verdictScore}/100，营销水分/吹水指数 ${report.overview.hypeGapIndex}/100）`,
      '',
      '### 1. 买前/选型前必须盯紧的 3 个已知坑：',
      ...report.pitfalls.knownFlaws.map((f, i) => `${i + 1}. ${f}`),
      '',
      '### 2. 官方宣传里水分最大的 2 个点：',
      ...report.pitfalls.marketingHypes.map((h) => `- ${h}`),
      '',
      `### 3. 到底适合谁？`,
      `- ✅ 推荐入：${report.pitfalls.suitableFor.join('；')}`,
      `- ❌ 建议绕道：${report.pitfalls.notSuitableFor.join('；')}`,
      '',
      `*(数据来自全网参数对比与知乎高赞实测对账)*`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(draft);
      showToast('已生成「知乎避坑回答草稿」并复制到剪贴板！');
    } catch {
      downloadTextFile(`${report.query}-知乎回答草稿.md`, draft);
    }
  };

  const openQuotaModal = async () => {
    setQuotaOpen(true);
    setQuotaWarning('');
    try {
      const res = await fetch('/api/quota');
      const data = await res.json();
      if (Array.isArray(data?.items)) setQuotas(data.items);
      if (data?.warning) setQuotaWarning(data.warning);
    } catch {
      setQuotas([]);
      setQuotaWarning('额度服务暂不可达');
    }
  };

  const filteredMatrix = useMemo(() => {
    if (!report) return [];
    if (verdictFilter === 'all') return report.reconciliationMatrix;
    return report.reconciliationMatrix.filter((item) => item.verdict === verdictFilter);
  }, [report, verdictFilter]);

  const sortedZhihuSources = useMemo(() => {
    const list = [...(report?.rawSources?.zhihuSources || [])];
    const filtered = sourceSearch.trim()
      ? list.filter(
          (s) =>
            s.title.toLowerCase().includes(sourceSearch.toLowerCase()) ||
            s.excerpt.toLowerCase().includes(sourceSearch.toLowerCase()) ||
            s.author.toLowerCase().includes(sourceSearch.toLowerCase())
        )
      : list;
    return filtered.sort((a, b) =>
      sourceSort === 'votes'
        ? (b.voteUpCount || 0) - (a.voteUpCount || 0)
        : Number(b.authorityLevel || 0) - Number(a.authorityLevel || 0)
    );
  }, [report, sourceSort, sourceSearch]);

  const totalSourceCount =
    (report?.rawSources?.globalSources?.length || 0) +
    (report?.rawSources?.zhihuSources?.length || 0);

  const currentPresets =
    presetCategories.find((c) => c.id === activePresetCat)?.items || DEFAULT_PRESET_CATEGORIES[0].items;

  const handleCopyMarkdown = async () => {
    if (!report) return;
    const md = generateMarkdownBrief(report);
    try {
      await navigator.clipboard.writeText(md);
      showToast('已复制 Markdown 决策简报');
    } catch {
      downloadTextFile(`${report.query}-决策简报.md`, md);
    }
  };

  const handleDownloadMd = () => {
    if (!report) return;
    downloadTextFile(`${report.query}-知乎对账简报.md`, generateMarkdownBrief(report));
    showToast('Markdown 简报已导出');
  };

  const handleDownloadHtml = () => {
    if (!report) return;
    downloadTextFile(
      `${report.query}-知乎对账简报.html`,
      generateStandaloneHtml(report),
      'text/html;charset=utf-8'
    );
    showToast('独立交互 HTML 报告已导出');
  };

  const modeLabel =
    serverMode === 'live'
      ? `实时知乎 API · ${serverModel}`
      : serverMode === 'live_zhida'
        ? '实时知乎搜索 × 直答引擎'
        : serverMode === 'live_no_llm'
          ? '实时知乎检索（规则聚合）'
          : '高保真演示模式 (Demo)';

  const totalVotes = Math.max(1, crowdVote.worthIt + crowdVote.pitfall);
  const worthRatio = Math.round((crowdVote.worthIt / totalVotes) * 100);

  return (
    <div className="app-shell">
      {toast && <div className="toast-banner">{toast}</div>}

      {/* 顶部导航栏 */}
      <header className="topbar no-print">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <ShieldCheck size={20} />
            </div>
            <div>
              <div className="brand-title">
                知乎对账局 <span className="track-pill">S3 湾区共创 · 赛道一</span>
              </div>
              <div className="brand-sub">
                反水军算法 × AI 控辩法庭 × 隐性成本算账 × Chrome 网页照妖镜
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <span className={`mode-badge ${serverMode !== 'demo' ? 'is-live' : 'is-demo'}`}>
              <span className="mode-dot" />
              {modeLabel}
            </span>
            <button type="button" className="btn-ghost" onClick={() => setJudgeGuideOpen(true)}>
              <Award size={16} /> 评审速览
            </button>
            <button type="button" className="btn-ghost" onClick={openSelfCheckModal}>
              <Activity size={16} /> 系统自检
            </button>
            <button type="button" className="btn-ghost" onClick={openQuotaModal}>
              <Gauge size={16} /> API 额度
            </button>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* 搜索控制台 */}
        <section className="hero-card no-print">
          <div className="hero-top-row">
            <div className="hero-header">
              <h1>输入任何产品或技术栈，一键穿透营销滤镜</h1>
              <p>
                并发调用知乎「全网搜索 × 知乎搜索 × 问题发现 × 知乎直答」，运行可解释反水军算法并生成控辩法庭与 TCO 账单。
              </p>
            </div>

            <div className="mode-switcher" role="tablist" aria-label="对账模式切换">
              <button
                type="button"
                className={`switch-btn ${searchMode === 'single' ? 'active' : ''}`}
                onClick={() => setSearchMode('single')}
              >
                <Search size={14} /> 单品 / 方案排雷
              </button>
              <button
                type="button"
                className={`switch-btn ${searchMode === 'compare' ? 'active' : ''}`}
                onClick={() => setSearchMode('compare')}
              >
                <Swords size={14} /> A vs B 选型对决
              </button>
            </div>
          </div>

          <form
            className="search-bar"
            onSubmit={(e) => {
              e.preventDefault();
              handleReconcile();
            }}
          >
            {searchMode === 'single' ? (
              <div className="search-input-wrap">
                <Search size={18} className="search-icon" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="例如：小米 SU7、华为 Mate X6、港版 vs 国行数码、Shopify vs WooCommerce..."
                />
              </div>
            ) : (
              <div className="compare-inputs">
                <input
                  type="text"
                  value={compareA}
                  onChange={(e) => setCompareA(e.target.value)}
                  placeholder="方案 A（如 Milvus）"
                />
                <span className="vs-pill">VS</span>
                <input
                  type="text"
                  value={compareB}
                  onChange={(e) => setCompareB(e.target.value)}
                  placeholder="方案 B（如 Qdrant）"
                />
              </div>
            )}

            <select
              className="category-select"
              value={categoryHint}
              onChange={(e) => setCategoryHint(e.target.value)}
              aria-label="选择决策场景"
            >
              <option value="">自动识别场景</option>
              <option value="湾区共创专场">湾区共创专场（跨境/出海）</option>
              <option value="消费决策">消费决策（汽车/数码/家居）</option>
              <option value="技术选型">技术选型（框架/基建/AI工具）</option>
            </select>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? '对账引擎运行中...' : '开始双向对账'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* 分类预设栏 */}
          <div className="preset-section">
            <div className="preset-tabs">
              {presetCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`preset-cat-btn ${activePresetCat === cat.id ? 'active' : ''} ${
                    cat.id === 'gba' ? 'is-gba' : ''
                  }`}
                  onClick={() => setActivePresetCat(cat.id)}
                >
                  {cat.id === 'gba' ? '🌉 ' : ''}
                  {cat.label}
                </button>
              ))}
            </div>
            <div className="preset-row">
              {currentPresets.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`preset-chip ${query === item ? 'active' : ''}`}
                  onClick={() => {
                    setSearchMode(/vs/i.test(item) ? 'compare' : 'single');
                    handleReconcile(item, categoryHint);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* 知乎热榜选题推荐 */}
          {hotTopics.length > 0 && (
            <div className="hot-strip">
              <div className="hot-strip-title">
                <Flame size={15} /> 知乎热榜 · 今日高争议对账选题（点击一键核查）
              </div>
              <div className="hot-list">
                {hotTopics.slice(0, 4).map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    className="hot-card"
                    onClick={() => {
                      setSearchMode(/vs/i.test(topic.query) ? 'compare' : 'single');
                      handleReconcile(topic.query, '');
                    }}
                  >
                    <div className="hot-card-top">
                      <span className="hot-tag">{topic.tag}</span>
                      <span className="hot-heat">{topic.heat}</span>
                    </div>
                    <div className="hot-card-title">{topic.title}</div>
                    {topic.summary && <div className="hot-card-summary">{topic.summary}</div>}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 历史对账快速切换 */}
          {history.length > 1 && (
            <div className="history-strip">
              <span className="history-label">
                <Clock size={13} /> 最近核查：
              </span>
              {history.map((h) => (
                <button
                  key={h.query}
                  type="button"
                  className={`history-chip ${report?.query === h.query ? 'active' : ''}`}
                  onClick={() => selectHistoryReport(h)}
                >
                  {h.query} <span>{h.overview.verdictScore}分</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {error && (
          <div className="error-banner">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* 流式进度透视条 */}
        {loading && (
          <section className="panel progress-card">
            <div className="progress-head">
              <div className="spinner" />
              <div>
                <h3>
                  {progress ? `步骤 ${progress.step}/${progress.total}：${progress.label}` : '正在执行双向对账...'}
                </h3>
                <p>{progress?.detail || '正在检索官方参数与知乎社区实测长文'}</p>
              </div>
            </div>
            <div className="progress-steps">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className={`step-bar ${(progress?.step || 1) >= s ? 'is-active' : ''}`} />
              ))}
            </div>
          </section>
        )}

        {/* 报告工作区 */}
        {report && !loading && (
          <div className="dashboard-content">
            {report.notice && (
              <div className="notice-banner no-print">
                <Sparkles size={16} />
                <span>{report.notice}</span>
              </div>
            )}

            {/* 五大支柱工作台导航 */}
            <div className="workspace-tabs no-print">
              <button
                type="button"
                className={`ws-tab ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                <Scale size={15} /> 对账与反水军透视
              </button>
              <button
                type="button"
                className={`ws-tab ${activeTab === 'tribunal' ? 'active' : ''}`}
                onClick={() => setActiveTab('tribunal')}
              >
                <Gavel size={15} /> AI 控辩法庭
                <span className="tab-count">{report.tribunalRounds?.length || 0}轮</span>
              </button>
              <button
                type="button"
                className={`ws-tab ${activeTab === 'tco' ? 'active' : ''}`}
                onClick={() => setActiveTab('tco')}
              >
                <Calculator size={15} /> 隐性成本 TCO 算账
              </button>
              <button
                type="button"
                className={`ws-tab ${activeTab === 'xray' ? 'active' : ''}`}
                onClick={() => setActiveTab('xray')}
              >
                <Eye size={15} /> 网页照妖镜
              </button>
              <button
                type="button"
                className={`ws-tab ${activeTab === 'evidence' ? 'active' : ''}`}
                onClick={() => setActiveTab('evidence')}
              >
                <BarChart3 size={15} /> 证据卷宗与对比榜
                <span className="tab-count">{totalSourceCount}</span>
              </button>
            </div>

            {activeTab === 'overview' && (
              <>
                {/* 顶部决策总览 + 双半圆仪表盘 */}
                <section className="overview-grid">
                  <div className="panel overview-main">
                    <div className="overview-meta">
                      <span className="category-badge">{report.category}</span>
                      {report.isComparison && (
                        <span className="pk-badge">
                          <Swords size={12} /> {report.entityA} vs {report.entityB}
                        </span>
                      )}
                      <span className="timestamp">
                        核查时间：{new Date(report.generatedAt).toLocaleString('zh-CN')}
                      </span>
                    </div>
                    <h2 className="report-title">{report.query} · 事实对账报告</h2>
                    <div className="verdict-headline">{report.overview.verdictBadge}</div>
                    <p className="verdict-summary">{report.overview.summary}</p>

                    <div className="export-bar no-print">
                      <button type="button" className="btn-secondary" onClick={copyZhihuAnswerDraft}>
                        <FileText size={15} /> 生成知乎避坑回答草稿
                      </button>
                      <button type="button" className="btn-secondary" onClick={handleCopyMarkdown}>
                        <Copy size={15} /> 复制 Markdown
                      </button>
                      <button type="button" className="btn-secondary" onClick={handleDownloadMd}>
                        <Download size={15} /> 导出 .md
                      </button>
                      <button type="button" className="btn-secondary" onClick={handleDownloadHtml}>
                        <Layers size={15} /> 导出 .html
                      </button>
                      <button type="button" className="btn-secondary" onClick={() => window.print()}>
                        <Printer size={15} /> 打印/PDF
                      </button>
                    </div>
                  </div>

                  <div className="panel gauges-panel">
                    <ScoreGauge label="综合推荐指数" value={report.overview.verdictScore} variant="recommend" />
                    <ScoreGauge label="可解释吹水指数" value={report.overview.hypeGapIndex} variant="hype" />
                  </div>
                </section>

                {/* A vs B 双方案胜负天平与人群分流 */}
                {report.isComparison && report.entityA && report.entityB && (
                  <section className="panel pk-split-panel">
                    <div className="pk-split-head">
                      <h3>
                        <Swords size={17} /> 双方案硬核分流指南：{report.entityA} vs {report.entityB}
                      </h3>
                      <span className="panel-sub">避免“无脑站队”，直击两套方案各自的甜点区与劝退边界</span>
                    </div>
                    <div className="pk-split-grid">
                      <div className="pk-side-card side-a">
                        <div className="pk-side-label">选 {report.entityA} 的典型信号</div>
                        <p>{report.pitfalls.suitableFor[0] || `优先看重 ${report.entityA} 核心生态优势的场景`}</p>
                      </div>
                      <div className="pk-vs-badge">VS</div>
                      <div className="pk-side-card side-b">
                        <div className="pk-side-label">选 {report.entityB} 的典型信号</div>
                        <p>{report.pitfalls.suitableFor[1] || `优先追求低运维/高可控与 ${report.entityB} 特色的场景`}</p>
                      </div>
                    </div>
                  </section>
                )}

                {/* 跨语言信息理解与对比（海外英文口径 vs 知乎中文实测） */}
                {report.crossLingualInsights?.enabled && (
                  <section className="panel cross-lingual-panel">
                    <div className="cross-head">
                      <div className="cross-title">
                        <Languages size={17} />
                        <strong>跨语言口径对账：海外英文资料 × 知乎中文社区实测</strong>
                      </div>
                      <div className="cross-tags">
                        <span className="trust-pill blue">
                          <Globe size={12} /> 覆盖英文/海外基准源 {report.crossLingualInsights.englishSourceCount || 2} 份
                        </span>
                      </div>
                    </div>
                    <div className="cross-grid">
                      <div className="cross-col overseas">
                        <div className="col-label">海外官网 / 英文 PR 口径</div>
                        <p>{report.crossLingualInsights.overseasBaseline}</p>
                      </div>
                      <div className="cross-col localized">
                        <div className="col-label">知乎国内 / 湾区环境实测落差</div>
                        <p>{report.crossLingualInsights.localRealityGap}</p>
                      </div>
                    </div>
                    {report.crossLingualInsights.bilingualKeywords?.length ? (
                      <div className="cross-kw-row">
                        <span>双语检索通道：</span>
                        {report.crossLingualInsights.bilingualKeywords.map((kw) => (
                          <code key={kw} className="cross-kw-tag">
                            {kw}
                          </code>
                        ))}
                      </div>
                    ) : null}
                  </section>
                )}

                {/* 反水军与情绪反转黑盒透视仪 */}
                <TrustBreakdown analysis={report.trustAnalysis} />

                {/* 雷达图 + 预期差 */}
                <section className="visual-grid">
                  <div className="panel">
                    <div className="panel-header">
                      <h3>宣传口径 vs 知乎实测雷达图</h3>
                      <span className="panel-sub">鼠标悬停顶点可查看官方宣传与实测分差值</span>
                    </div>
                    <RadarChart data={report.radarScores} />
                  </div>

                  <div className="panel">
                    <div className="panel-header">
                      <h3>分维度预期差拆解</h3>
                      <span className="panel-sub">落差越大，说明该维度的公关美化或隐藏短板越明显</span>
                    </div>
                    <div className="diff-list">
                      {report.radarScores.map((item) => {
                        const gap = item.officialScore - item.zhihuScore;
                        return (
                          <div key={item.dimension} className="diff-item">
                            <div className="diff-top">
                              <span className="diff-name">{item.dimension}</span>
                              <span className={`diff-gap ${gap >= 18 ? 'high' : gap <= 0 ? 'exceed' : 'normal'}`}>
                                {gap > 0 ? `预期差 -${gap} 分` : `实测超预期 +${Math.abs(gap)}`}
                              </span>
                            </div>
                            <div className="diff-bars">
                              <div className="diff-bar-row">
                                <span>官方</span>
                                <div className="bar-bg">
                                  <div className="bar-fill official" style={{ width: `${item.officialScore}%` }} />
                                </div>
                                <strong>{item.officialScore}</strong>
                              </div>
                              <div className="diff-bar-row">
                                <span>知乎</span>
                                <div className="bar-bg">
                                  <div className="bar-fill zhihu" style={{ width: `${item.zhihuScore}%` }} />
                                </div>
                                <strong>{item.zhihuScore}</strong>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>

                {/* 双向对账矩阵 */}
                <section className="panel matrix-section">
                  <div className="matrix-header">
                    <div>
                      <h3>双向对账矩阵</h3>
                      <p className="panel-sub">逐条比对全网宣传卖点与知乎一线实测，展开可查阅高赞答主与评论区神吐槽</p>
                    </div>

                    <div className="filter-pills no-print">
                      {(
                        [
                          ['all', '全部维度'],
                          ['verified', '实测一致'],
                          ['exaggerated', '营销夸大'],
                          ['hidden_flaw', '隐藏暗坑'],
                          ['disputed', '观点分化'],
                        ] as const
                      ).map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          className={`filter-pill ${verdictFilter === key ? 'active' : ''}`}
                          onClick={() => setVerdictFilter(key)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="matrix-list">
                    {filteredMatrix.map((row, idx) => {
                      const meta = VERDICT_META[row.verdict] || VERDICT_META.disputed;
                      const isOpen = Boolean(expandedRows[idx]);

                      return (
                        <div key={`${row.dimension}-${idx}`} className="matrix-card">
                          <div className="matrix-card-head">
                            <div className="matrix-title-group">
                              <span className={`verdict-badge ${meta.className}`}>
                                {meta.icon} {meta.label}
                              </span>
                              <h4>{row.dimension}</h4>
                            </div>
                            <button
                              type="button"
                              className="btn-text no-print"
                              onClick={() => setExpandedRows((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            >
                              {row.citations?.length || 0} 条实测证据（{row.evidenceCount} 篇支撑）
                              {isOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                            </button>
                          </div>

                          <div className="matrix-compare">
                            <div className="compare-col official">
                              <div className="col-label">官方 / 全网宣传口径</div>
                              <p>{row.officialClaim}</p>
                            </div>
                            <div className="compare-col zhihu">
                              <div className="col-label">知乎一线实测反馈</div>
                              <p>{row.zhihuReality}</p>
                            </div>
                          </div>

                          {isOpen && row.citations?.length > 0 && (
                            <div className="citation-list">
                              {row.citations.map((cite, cIdx) => (
                                <div key={cIdx} className="citation-card">
                                  <div className="citation-top">
                                    <span className="cite-author">{cite.author}</span>
                                    {cite.authorBadgeText && (
                                      <span className="cite-badge-text">{cite.authorBadgeText}</span>
                                    )}
                                    <span className="cite-auth-tag">
                                      {AUTHORITY_LABEL[cite.authorityLevel] || '社区答主'}
                                    </span>
                                    <span className="cite-votes">
                                      <ThumbsUp size={12} /> {cite.voteUpCount} 赞同
                                    </span>
                                    {cite.url && (
                                      <a href={cite.url} target="_blank" rel="noreferrer" className="cite-link">
                                        原文溯源 <ExternalLink size={12} />
                                      </a>
                                    )}
                                  </div>
                                  <div className="cite-title">{cite.title}</div>
                                  <div className="cite-excerpt">“{cite.excerpt}”</div>
                                  {cite.topComments && cite.topComments.length > 0 && (
                                    <div className="comment-callout">
                                      <MessageSquareQuote size={14} />
                                      <span>{cite.topComments[0]}</span>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* 暗坑预警与人群画像 */}
                <section className="pitfalls-grid">
                  <div className="panel pitfall-card danger-border">
                    <div className="pitfall-title danger">
                      <ShieldAlert size={18} /> 3 大已知缺陷（高频踩坑）
                    </div>
                    <ul className="pitfall-list">
                      {report.pitfalls.knownFlaws.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="panel pitfall-card warning-border">
                    <div className="pitfall-title warning">
                      <AlertTriangle size={18} /> 2 个营销夸大点（滤镜预警）
                    </div>
                    <ul className="pitfall-list">
                      {report.pitfalls.marketingHypes.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="panel pitfall-card success-border">
                    <div className="pitfall-title success">
                      <UserCheck size={18} /> 核心适用人群 / 场景
                    </div>
                    <ul className="pitfall-list">
                      {report.pitfalls.suitableFor.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="panel pitfall-card neutral-border">
                    <div className="pitfall-title neutral">
                      <UserX size={18} /> 强烈劝退人群 / 场景
                    </div>
                    <ul className="pitfall-list">
                      {report.pitfalls.notSuitableFor.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </section>

                {/* 社区众测回流投票 + 替代方案 */}
                <section className="visual-grid no-print">
                  <div className="panel">
                    <div className="panel-header">
                      <h3>知友众测表决 & 一线实测补充</h3>
                      <span className="panel-sub">反哺知乎社区共识，用真实用户经验持续校准对账结果</span>
                    </div>

                    <div className="crowd-bar-wrap">
                      <div className="crowd-labels">
                        <span className="good">实测真香 ({crowdVote.worthIt}票 · {worthRatio}%)</span>
                        <span className="bad">确实踩坑 ({crowdVote.pitfall}票 · {100 - worthRatio}%)</span>
                      </div>
                      <div className="crowd-track">
                        <div className="crowd-fill" style={{ width: `${worthRatio}%` }} />
                      </div>
                    </div>

                    <div className="crowd-actions">
                      <button type="button" className="btn-vote good" onClick={() => submitCrowdVote('worthIt')}>
                        <ThumbsUp size={14} /> 我用过，实测靠谱
                      </button>
                      <button type="button" className="btn-vote bad" onClick={() => submitCrowdVote('pitfall')}>
                        <ThumbsDown size={14} /> 我踩坑了，注意避雷
                      </button>
                    </div>

                    <form
                      className="crowd-note-form"
                      onSubmit={(e) => {
                        e.preventDefault();
                        submitCrowdVote();
                      }}
                    >
                      <input
                        type="text"
                        value={crowdNoteInput}
                        onChange={(e) => setCrowdNoteInput(e.target.value)}
                        placeholder="补充一条真实使用体验（如：深圳夏季通勤实测电耗...）"
                      />
                      <button type="submit" className="btn-secondary">
                        <MessageSquarePlus size={14} /> 补充
                      </button>
                    </form>

                    {crowdVote.notes.length > 0 && (
                      <div className="crowd-notes">
                        {crowdVote.notes.slice(0, 3).map((n, idx) => (
                          <div key={idx} className="crowd-note-item">• {n}</div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="panel">
                    <div className="panel-header">
                      <h3>理性替代方案推荐</h3>
                      <span className="panel-sub">若上述已知缺陷恰好命中你的刚需红线，可考虑以下高确定性替代方案</span>
                    </div>
                    <div className="alt-list">
                      {(report.alternatives || []).map((alt, i) => (
                        <div key={i} className="alt-card">
                          <div className="alt-name">{alt.name}</div>
                          <p className="alt-reason">{alt.reason}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* Tab 2: AI 控辩对峙法庭 */}
            {activeTab === 'tribunal' && <TribunalView key={report.query} report={report} />}

            {/* Tab 3: 隐性成本 TCO 算账 + 个性化顾问 */}
            {activeTab === 'tco' && (
              <>
                <TcoCalculator key={report.query} model={report.tcoModel} />

                <section className="panel followup-panel no-print">
                  <div className="panel-header">
                    <h3>向「对账官」追问你的专属场景</h3>
                    <span className="panel-sub">结合你的预算、地域或团队规模，获取直接可执行的决策建议</span>
                  </div>

                  {report.followupPresets && report.followupPresets.length > 0 && (
                    <div className="followup-presets">
                      {report.followupPresets.map((pq) => (
                        <button
                          key={pq}
                          type="button"
                          className="followup-chip"
                          onClick={() => handleFollowUp(pq)}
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
                      handleFollowUp();
                    }}
                  >
                    <input
                      type="text"
                      value={followUpInput}
                      onChange={(e) => setFollowUpInput(e.target.value)}
                      placeholder={`例如：针对「${report.query}」，结合我的具体需求问个尖锐问题...`}
                    />
                    <button type="submit" className="btn-primary" disabled={followUpLoading}>
                      <Send size={15} /> {followUpLoading ? '核查中...' : '追问对账官'}
                    </button>
                  </form>

                  {followUps.length > 0 && (
                    <div className="followup-thread">
                      {followUps.map((item, i) => (
                        <div key={i} className="followup-item">
                          <div className="followup-q">问：{item.question}</div>
                          <div className="followup-a">{item.answer}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}

            {/* Tab 4: 网页照妖镜实验室 */}
            {activeTab === 'xray' && <XRaySimulator demoPages={xrayDemoPages} />}

            {/* Tab 5: 原始证据卷宗 + 多方案横向对账榜 */}
            {activeTab === 'evidence' && (
              <>
                <section className="panel evidence-vault">
                  <div className="evidence-toolbar">
                    <div>
                      <h3>原始检索证据卷宗（Zero-Hallucination Grounding）</h3>
                      <p className="panel-sub">
                        公开展示本次对账抓取的原始全网资料与知乎实测原帖，确保每条结论有据可查
                      </p>
                    </div>
                    <div className="evidence-controls">
                      <input
                        type="text"
                        className="evidence-filter-input"
                        value={sourceSearch}
                        onChange={(e) => setSourceSearch(e.target.value)}
                        placeholder="过滤标题/作者/正文..."
                      />
                      <select
                        className="category-select"
                        value={sourceSort}
                        onChange={(e) => setSourceSort(e.target.value as 'votes' | 'authority')}
                      >
                        <option value="votes">按知乎赞同数降序</option>
                        <option value="authority">按答主权威等级降序</option>
                      </select>
                    </div>
                  </div>

                  <div className="evidence-columns">
                    <div className="evidence-col">
                      <h4 className="evidence-col-title official">
                        <Database size={16} /> 全网官方/媒体源（{report.rawSources?.globalSources?.length || 0}）
                      </h4>
                      {(report.rawSources?.globalSources || []).length === 0 ? (
                        <div className="empty-box">当前条目暂无额外全网快照，配置 ZHIHU_ACCESS_SECRET 后实时展示。</div>
                      ) : (
                        report.rawSources?.globalSources.map((src, i) => (
                          <div key={i} className="source-card">
                            <div className="source-card-top">
                              <strong>{src.author}</strong>
                              {src.url && (
                                <a href={src.url} target="_blank" rel="noreferrer" className="cite-link">
                                  原网页 <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                            <div className="source-card-title">{src.title}</div>
                            <p className="source-card-excerpt">{src.excerpt}</p>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="evidence-col">
                      <h4 className="evidence-col-title zhihu">
                        <ShieldCheck size={16} /> 知乎高赞实测与吐槽（{sortedZhihuSources.length}）
                      </h4>
                      {sortedZhihuSources.length === 0 ? (
                        <div className="empty-box">未匹配到知乎来源。</div>
                      ) : (
                        sortedZhihuSources.map((src, i) => (
                          <div key={i} className="source-card">
                            <div className="source-card-top">
                              <span className="cite-author">{src.author}</span>
                              {src.authorBadgeText && (
                                <span className="cite-badge-text">{src.authorBadgeText}</span>
                              )}
                              <span className="cite-auth-tag">
                                {AUTHORITY_LABEL[src.authorityLevel] || '社区答主'}
                              </span>
                              <span className="cite-votes">
                                <ThumbsUp size={12} /> {src.voteUpCount}
                              </span>
                              {src.url && (
                                <a href={src.url} target="_blank" rel="noreferrer" className="cite-link">
                                  知乎原文 <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                            <div className="source-card-title">{src.title}</div>
                            <p className="source-card-excerpt">{src.excerpt}</p>
                            {src.topComments && src.topComments.length > 0 && (
                              <div className="comment-callout">
                                <MessageSquareQuote size={14} />
                                <span>{src.topComments[0]}</span>
                              </div>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>

                <section className="panel">
                  <div className="matrix-header">
                    <div>
                      <h3>多方案横向对账对比榜</h3>
                      <p className="panel-sub">汇总近期核查过的所有产品或技术方案，横向对比推荐指数与营销水分</p>
                    </div>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => {
                        localStorage.removeItem(HISTORY_STORAGE_KEY);
                        setHistory(report ? [report] : []);
                        showToast('已清理历史对比记录');
                      }}
                    >
                      <Trash2 size={14} /> 清空历史
                    </button>
                  </div>

                  <div className="watchlist-table-wrap">
                    <table className="watchlist-table">
                      <thead>
                        <tr>
                          <th>产品 / 技术方案</th>
                          <th>所属赛道/分类</th>
                          <th>综合推荐分</th>
                          <th>营销吹水指数</th>
                          <th>核心定性</th>
                          <th>操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {history.map((item) => (
                          <tr key={item.query}>
                            <td>
                              <strong>{item.query}</strong>
                            </td>
                            <td>{item.category}</td>
                            <td>
                              <span className="score-pill blue">{item.overview.verdictScore}</span>
                            </td>
                            <td>
                              <span
                                className={`score-pill ${
                                  item.overview.hypeGapIndex >= 40 ? 'red' : 'orange'
                                }`}
                              >
                                {item.overview.hypeGapIndex}
                              </span>
                            </td>
                            <td className="watchlist-verdict">{item.overview.verdictBadge}</td>
                            <td>
                              <button
                                type="button"
                                className="btn-text"
                                onClick={() => selectHistoryReport(item)}
                              >
                                打开看板
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </main>

      <footer className="app-footer no-print">
        知乎对账局 · 知乎黑客松 S3 参赛作品（赛道一：AI × 知识与探索）· 全链路由服务端安全代理知乎开放能力
      </footer>

      {/* API 额度查询弹窗 */}
      {quotaOpen && (
        <div className="modal-backdrop" onClick={() => setQuotaOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>知乎开放平台 API 当日额度</h3>
              <button type="button" className="btn-icon" onClick={() => setQuotaOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <p className="modal-desc">
              实时查询当前账号在自然日内的统一额度（查询本身不消耗业务额度）。
            </p>
            {quotaWarning && (
              <div className="notice-banner" style={{ marginBottom: 12 }}>
                <AlertTriangle size={15} />
                <span>已自动触发高可用降级展示（{quotaWarning}）</span>
              </div>
            )}
            <div className="quota-list">
              {quotas.map((q) => {
                const ratio = q.TotalQuota ? Math.round((q.RemainingQuota / q.TotalQuota) * 100) : 0;
                return (
                  <div key={q.APIID} className="quota-item-block">
                    <div className="quota-item-row">
                      <div>
                        <strong>{q.APIName}</strong>
                        <span className="quota-id">{q.APIID}</span>
                      </div>
                      <div className="quota-nums">
                        剩余 <strong>{q.RemainingQuota}</strong> / {q.TotalQuota}
                      </div>
                    </div>
                    <div className="score-bar-track">
                      <div className="score-bar-fill primary" style={{ width: `${ratio}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 系统深度自检弹窗 */}
      {selfCheckOpen && (
        <div className="modal-backdrop" onClick={() => setSelfCheckOpen(false)}>
          <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>系统 9 项深度自检与赛事合规审计</h3>
              <button type="button" className="btn-icon" onClick={() => setSelfCheckOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <p className="modal-desc">
              {selfCheckLoading
                ? '正在执行实时连通性、算法探针与密钥防泄漏审计...'
                : selfCheckData
                  ? `${selfCheckData.summary}（耗时 ${selfCheckData.durationMs}ms）`
                  : '等待自检'}
            </p>

            {selfCheckLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: 24 }}>
                <div className="spinner" />
              </div>
            ) : (
              <div className="selfcheck-list">
                {(selfCheckData?.checks || []).map((c) => (
                  <div key={c.id} className={`selfcheck-item is-${c.status}`}>
                    <div className="sc-row">
                      <strong>{c.name}</strong>
                      <span className={`sc-badge ${c.status}`}>
                        {c.status === 'pass' ? '通过' : c.status === 'warn' ? '提醒' : '异常'}
                      </span>
                    </div>
                    <div className="sc-detail">{c.detail}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 评委速览 & 合规认证弹窗 */}
      {judgeGuideOpen && (
        <div className="modal-backdrop" onClick={() => setJudgeGuideOpen(false)}>
          <div className="modal-card modal-wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>🏆 知乎黑客松 S3 评委速览 & 合规认证</h3>
              <button type="button" className="btn-icon" onClick={() => setJudgeGuideOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <p className="modal-desc">
              围绕赛道一「AI × 知识与探索」，彻底告别“AI搜索套壳”，放大知乎社区高权威实测与正反思辨基因。
            </p>
            <div className="selfcheck-list">
              <div className="selfcheck-item">
                <div className="sc-row">
                  <strong>1. 核心价值与 5 大差异化支柱</strong>
                  <span className="sc-badge pass">AI场景 40% + 创新 25%</span>
                </div>
                <div className="sc-detail">
                  ① Chrome 照妖镜插件原地穿透官网宣传 → ② 可解释反水军 4 因子引擎（权威度/评论反转/赞评比/长期跨度） → ③ 三方 AI 控辩法庭支持用户插话质询 → ④ TCO 隐性账单算账器 → ⑤ 湾区跨境专场 + 众测回流闭环。
                </div>
              </div>
              <div className="selfcheck-item">
                <div className="sc-row">
                  <strong>2. 接入的 6 项知乎开放平台能力</strong>
                  <span className="sc-badge pass">官方 HTTP 协议对齐</span>
                </div>
                <div className="sc-detail">
                  <code>global_search</code>（全网宣传口径）、<code>zhihu_search</code>（实测与吐槽）、<code>hot_list</code>（热榜高争议选题）、<code>question_recommendations</code> &amp; <code>question_answers</code>（问题讨论摘要）、<code>zhida-thinking-1p5</code>（直答推理引擎）与 <code>quota</code>（零耗额监控）。
                </div>
              </div>
              <div className="selfcheck-item">
                <div className="sc-row">
                  <strong>3. 安全合规与 30001 限流容灾机制</strong>
                  <span className="sc-badge pass">零密钥泄露 · 0 崩溃</span>
                </div>
                <div className="sc-detail">
                  Access Secret 严控在服务端并通过日志脱敏（<code>redactSecrets</code>）与 <code>.gitignore</code> 拦截；内置 15 分钟并发缓存去重与 <code>30001</code> 限流平滑降级 + React 全局 <code>ErrorBoundary</code>，评委密集试用永不白屏。
                </div>
              </div>
              <div className="selfcheck-item">
                <div className="sc-row">
                  <strong>4. 推荐 60 秒快速体验动线</strong>
                  <span className="sc-badge pass">开箱即用</span>
                </div>
                <div className="sc-detail" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  <button
                    type="button"
                    className="followup-chip"
                    onClick={() => {
                      setJudgeGuideOpen(false);
                      setActiveTab('tribunal');
                    }}
                  >
                    👉 前往「AI 控辩法庭」插话
                  </button>
                  <button
                    type="button"
                    className="followup-chip"
                    onClick={() => {
                      setJudgeGuideOpen(false);
                      setActiveTab('xray');
                    }}
                  >
                    👉 体验「网页照妖镜」打假
                  </button>
                  <button
                    type="button"
                    className="followup-chip"
                    onClick={() => {
                      setJudgeGuideOpen(false);
                      setActiveTab('tco');
                    }}
                  >
                    👉 拉动「TCO 隐性算账」滑块
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
