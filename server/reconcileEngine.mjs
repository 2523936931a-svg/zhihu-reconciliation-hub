import {
  globalSearch,
  zhihuSearch,
  recommendQuestions,
  getQuestionAnswers,
  zhidaChat,
  redactSecrets,
} from './zhihuClient.mjs';
import {
  buildDynamicDemoReport,
  answerDemoFollowUp,
  buildTcoModelForReport,
  matchFlagshipDemo,
} from './demoData.mjs';
import { analyzeTrustSignals } from './trustEngine.mjs';

const LIVE_CACHE_TTL_MS = 60 * 60 * 1000;
const liveReportCache = new Map();
const inflightLiveRequests = new Map();

export function clearReconcileCache() {
  liveReportCache.clear();
  inflightLiveRequests.clear();
}

function getCachedLiveReport(cacheKey) {
  const hit = liveReportCache.get(cacheKey);
  if (!hit) return null;
  if (Date.now() - hit.cachedAt > LIVE_CACHE_TTL_MS) {
    liveReportCache.delete(cacheKey);
    return null;
  }
  return hit.report;
}

function setCachedLiveReport(cacheKey, report) {
  if (liveReportCache.size >= 100) {
    const oldestKey = liveReportCache.keys().next().value;
    if (oldestKey) liveReportCache.delete(oldestKey);
  }
  liveReportCache.set(cacheKey, { report, cachedAt: Date.now() });
}

function cleanSnippet(text = '') {
  return String(text).replace(/<\/?em>/g, '').replace(/\s+/g, ' ').trim();
}

function formatSourceSummary(items = [], label = '来源') {
  return items.slice(0, 8).map((item, idx) => ({
    index: idx + 1,
    sourceGroup: label,
    title: cleanSnippet(item.Title),
    url: item.Url || '',
    author: item.AuthorName || '匿名/官方源',
    authorBadgeText: item.AuthorBadgeText || '',
    authorityLevel: item.AuthorityLevel || '1',
    voteUpCount: item.VoteUpCount || 0,
    commentCount: item.CommentCount || 0,
    excerpt: cleanSnippet(item.ContentText).slice(0, 420),
    topComments: (item.CommentInfoList || [])
      .slice(0, 2)
      .map((c) => cleanSnippet(c.Content))
      .filter(Boolean),
  }));
}

function buildTribunalRoundsFromMatrix(matrix = [], query = '') {
  return matrix.map((item, idx) => {
    const firstCite = item.citations?.[0];
    const citeNote = firstCite
      ? `据 ${firstCite.author}（${firstCite.voteUpCount} 赞同）实测：${firstCite.excerpt}`
      : '';
    const verdictMap = {
      verified: '裁定：官方宣称基本属实，常规场景可信',
      exaggerated: '裁定：存在明显营销预期差，建议打折看待',
      disputed: '裁定：正反实测分化较大，高度依赖个人场景',
      hidden_flaw: '裁定：官方刻意淡化，属高频踩坑暗雷区',
    };

    return {
      round: idx + 1,
      topic: item.dimension,
      verdict: item.verdict,
      advocate: {
        role: `${query} · 官方宣传代表`,
        statement: item.officialClaim,
      },
      challenger: {
        role: '知乎退货/踩坑质检员',
        statement: `${item.zhihuReality}${citeNote ? `（${citeNote}）` : ''}`,
        citation: firstCite || null,
      },
      judge: {
        role: '首席避坑裁判官',
        ruling: verdictMap[item.verdict] || verdictMap.disputed,
      },
    };
  });
}

function isCrossLingualTarget(query = '', category = '') {
  const combined = `${query} ${category}`.trim();
  const nonVsLatin = combined.replace(/\bvs\b/gi, '');
  return (
    /[A-Za-z]{3,}/.test(nonVsLatin) ||
    /跨境|出海|港版|海外|香港|英语|GitHub|SaaS/i.test(combined)
  );
}

function buildCrossLingualInsights(report, globalSources = [], matrix = []) {
  const existing = report?.crossLingualInsights;
  const targetCross = isCrossLingualTarget(report?.query, report?.category);
  const englishCount = (globalSources || []).filter((s) =>
    /[A-Za-z]{4,}\s+[A-Za-z]{4,}/.test(`${s.title || ''} ${s.excerpt || ''}`)
  ).length;

  const baseQuery = (report?.entityA || report?.query || '').replace(/[（(].*?[）)]/g, '').trim();
  const defaultBilingualKeywords = [
    `${baseQuery} official docs pricing limits`,
    `${report?.query} 知乎 实测 吐槽`,
  ];

  if (existing && existing.enabled) {
    return {
      enabled: true,
      englishSourceCount: Number(existing.englishSourceCount || Math.max(englishCount, globalSources.length || 2)),
      bilingualKeywords:
        Array.isArray(existing.bilingualKeywords) && existing.bilingualKeywords.length > 0
          ? existing.bilingualKeywords
          : defaultBilingualKeywords,
      overseasBaseline: existing.overseasBaseline || matrix[0]?.officialClaim || '海外官方基准口径',
      localRealityGap: existing.localRealityGap || matrix[0]?.zhihuReality || '知乎中文社区实测落差',
    };
  }

  if (!targetCross && englishCount === 0) {
    return { enabled: false };
  }

  const firstMatrix = matrix[0];

  return {
    enabled: true,
    englishSourceCount: Math.max(englishCount, globalSources.length || 2),
    bilingualKeywords: defaultBilingualKeywords,
    overseasBaseline:
      firstMatrix?.officialClaim ||
      globalSources[0]?.excerpt ||
      '海外官网及英文宣传文档多聚焦理想吞吐指标、低入门定价与开发者生态愿景。',
    localRealityGap:
      firstMatrix?.zhihuReality ||
      report?.pitfalls?.knownFlaws?.[0] ||
      '结合中文网络与知乎国内/湾区一线环境实测，网络合规、售后主体及本地化隐藏账单往往决定真实落地体验。',
  };
}

function enrichReportWithPillars(report) {
  const globalSources = report?.rawSources?.globalSources || [];
  const zhihuSources = report?.rawSources?.zhihuSources || [];
  const matrix = Array.isArray(report?.reconciliationMatrix)
    ? report.reconciliationMatrix.map((m) => ({
        ...m,
        citations: Array.isArray(m.citations) ? m.citations : [],
        evidenceCount: Number(m.evidenceCount || 1),
      }))
    : [];

  const radarScores =
    Array.isArray(report?.radarScores) && report.radarScores.length >= 3
      ? report.radarScores
      : [
          { dimension: '核心能力', officialScore: 90, zhihuScore: 78 },
          { dimension: '真实性价比', officialScore: 88, zhihuScore: 72 },
          { dimension: '长期稳定性', officialScore: 89, zhihuScore: 75 },
          { dimension: '售后支持', officialScore: 86, zhihuScore: 74 },
        ];

  const trustAnalysis = analyzeTrustSignals(zhihuSources, matrix);

  // 若存在一手知乎来源，用可解释反水军算法计算出的吹水指数替代拍脑袋数字
  const overview = {
    verdictScore: Number(report?.overview?.verdictScore || 75),
    verdictBadge: report?.overview?.verdictBadge || '已完成全网口径与知乎实测交叉核验',
    summary: report?.overview?.summary || '',
    ...report.overview,
    hypeGapIndex:
      zhihuSources.length > 0 ? trustAnalysis.computedHypeIndex : Number(report?.overview?.hypeGapIndex || 35),
  };

  return {
    ...report,
    radarScores,
    reconciliationMatrix: matrix,
    overview,
    trustAnalysis,
    crossLingualInsights: buildCrossLingualInsights(report, globalSources, matrix),
    tribunalRounds: buildTribunalRoundsFromMatrix(matrix, report.query),
    tcoModel: report.tcoModel || buildTcoModelForReport(report),
  };
}

function buildReconcilePrompts({ query, categoryHint, globalSources, zhihuSources, questionAnswers }) {
  const systemPrompt = `你是「知乎对账局」的首席事实核查与消费/技术决策分析师。
你的任务是将【全网官方/媒体宣称】与【知乎一线用户实测/踩坑/高赞长文】进行逐条对账，帮助用户剔除水军软文与营销滤镜。

严格要求：
1. 必须仅输出合法的 JSON 对象，不要包含 Markdown 代码块标记或多余说明。
2. 所有结论必须基于提供的检索来源，严禁编造未出现的引用链接；citations 中的 url、title、author、voteUpCount、authorityLevel 必须直接引用输入数据中的真实字段。
3. verdict 只能是以下四个枚举之一：
   - "verified": 实测与宣传基本一致
   - "exaggerated": 存在明显营销夸大或预期差
   - "disputed": 社区观点严重分化/因人而异
   - "hidden_flaw": 官方未提但社区高频曝光的暗坑

JSON 输出格式如下：
{
  "category": "所属分类，如：消费决策 · 数码硬件 或 技术选型 · 后端架构",
  "isComparison": false,
  "entityA": "可选，若为A vs B对比填A",
  "entityB": "可选，若为A vs B对比填B",
  "overview": {
    "verdictScore": 0到100的综合推荐指数整数,
    "hypeGapIndex": 0到100的吹水指数整数,
    "verdictBadge": "一句话犀利定性结论（28字以内）",
    "summary": "130字以内的核心对账总结，点明宣传亮点与知乎实测落差"
  },
  "radarScores": [
    { "dimension": "维度名称（4-6字）", "officialScore": 80到98, "zhihuScore": 40到95 }
  ],
  "reconciliationMatrix": [
    {
      "dimension": "对账维度",
      "officialClaim": "全网/官方宣称的卖点或口径",
      "zhihuReality": "知乎一线实测反馈与真实情况",
      "verdict": "verified | exaggerated | disputed | hidden_flaw",
      "evidenceCount": 估计支撑该维度的讨论热度数字,
      "citations": [
        {
          "title": "来源标题",
          "author": "作者名",
          "authorBadgeText": "作者认证头衔或空字符串",
          "authorityLevel": "1-4",
          "voteUpCount": 123,
          "url": "原链接",
          "excerpt": "核心实测摘要（60字内）",
          "topComments": ["可选评论区高赞吐槽"]
        }
      ]
    }
  ],
  "pitfalls": {
    "knownFlaws": ["已知缺陷1", "已知缺陷2", "已知缺陷3"],
    "marketingHypes": ["营销夸大点1", "营销夸大点2"],
    "suitableFor": ["适用人群/场景1", "适用人群/场景2"],
    "notSuitableFor": ["劝退人群/场景1", "劝退人群/场景2"]
  },
  "alternatives": [
    { "name": "替代方案名称", "reason": "推荐替代的核心理由" }
  ],
  "followupPresets": ["用户可能追问的个性化场景问题1", "问题2"],
  "crossLingualInsights": {
    "enabled": true,
    "overseasBaseline": "若存在英文/海外官网口径，概括海外宣传基准（60字内）",
    "localRealityGap": "对比中文知乎环境（如国内网络、合规、售后政策）的落差（60字内）"
  }
}`;

  const compactGlobal = (globalSources || []).slice(0, 6).map((s) => ({
    title: s.title,
    url: s.url,
    author: s.author,
    excerpt: String(s.excerpt || '').slice(0, 220),
  }));
  const compactZhihu = (zhihuSources || []).slice(0, 6).map((s) => ({
    title: s.title,
    url: s.url,
    author: s.author,
    authorBadgeText: s.authorBadgeText,
    authorityLevel: s.authorityLevel,
    voteUpCount: s.voteUpCount,
    excerpt: String(s.excerpt || '').slice(0, 240),
    topComments: s.topComments,
  }));

  const userPrompt = `请对「${query}」（场景偏好：${categoryHint || '自动识别'}）进行双向对账分析。

【一、全网搜索（官方口径/新闻媒体）】
${JSON.stringify(compactGlobal, null, 2)}

【二、知乎站内搜索（真实用户实测/踩坑/高赞拆解）】
${JSON.stringify(compactZhihu, null, 2)}

${questionAnswers?.length ? `【三、知乎核心圆桌/问题回答摘要】\n${JSON.stringify(questionAnswers.slice(0, 4), null, 2)}` : ''}

请输出 4-5 个关键维度的对账矩阵、5-6 个雷达图评分维度、3 大已知缺陷、2 个营销夸大点、适用与劝退人群画像、2 个替代方案及 2 个追问建议。`;

  return { systemPrompt, userPrompt };
}

/**
 * 强韧解析 LLM / 知乎直答 JSON 输出（支持剥离 <think>...</think> 推理标签与 Markdown 代码块）
 */
export function parseJsonResponse(rawContent = '') {
  const withoutThink = String(rawContent).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fencedMatch = withoutThink.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : withoutThink;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  const jsonSlice = start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate;
  return JSON.parse(jsonSlice);
}

async function callExternalLlm({ systemPrompt, userPrompt, llmConfig }) {
  const endpoint = `${llmConfig.baseUrl.replace(/\/+$/, '')}/chat/completions`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${llmConfig.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: llmConfig.model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`LLM 接口请求失败 (${res.status}): ${errText.slice(0, 160)}`);
    }

    const json = await res.json();
    const rawContent = json?.choices?.[0]?.message?.content || '';
    return parseJsonResponse(rawContent);
  } finally {
    clearTimeout(timeout);
  }
}

function withTimeout(promise, ms, fallbackValue) {
  let timer;
  return Promise.race([
    promise,
    new Promise((resolve) => {
      timer = setTimeout(() => resolve(fallbackValue), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

function buildRuleBasedLiveReport(query, categoryHint, globalSources, zhihuSources) {
  const flagship = matchFlagshipDemo(query);
  if (flagship) {
    const liveTopCite = zhihuSources[0]
      ? {
          title: zhihuSources[0].title,
          author: zhihuSources[0].author,
          authorBadgeText: zhihuSources[0].authorBadgeText,
          authorityLevel: zhihuSources[0].authorityLevel,
          voteUpCount: zhihuSources[0].voteUpCount,
          url: zhihuSources[0].url,
          excerpt: zhihuSources[0].excerpt.slice(0, 95),
          topComments: zhihuSources[0].topComments,
        }
      : null;

    const mergedMatrix = (flagship.reconciliationMatrix || []).map((row, idx) =>
      idx === 0 && liveTopCite
        ? { ...row, citations: [liveTopCite, ...(row.citations || []).slice(0, 1)] }
        : row
    );

    return {
      ...flagship,
      category: categoryHint || flagship.category,
      mode: 'live_no_llm',
      generatedAt: new Date().toISOString(),
      reconciliationMatrix: mergedMatrix,
      rawSources: {
        globalSources: globalSources.length > 0 ? globalSources : flagship.rawSources?.globalSources || [],
        zhihuSources: zhihuSources.length > 0 ? zhihuSources : flagship.rawSources?.zhihuSources || [],
      },
    };
  }

  const matrix = [];
  if (globalSources.length > 0 || zhihuSources.length > 0) {
    const topGlobal = globalSources[0];
    const topZhihu = zhihuSources[0];
    matrix.push({
      dimension: '全网公开宣传 vs 知乎真实反馈',
      officialClaim: topGlobal
        ? `${topGlobal.title}：${topGlobal.excerpt.slice(0, 110)}...`
        : `全网检索暂未命中「${query}」明确官方宣传页。`,
      zhihuReality: topZhihu
        ? `${topZhihu.author}（${topZhihu.voteUpCount} 赞）：${topZhihu.excerpt.slice(0, 130)}...`
        : `知乎站内暂未检索到足够的负向踩坑讨论。`,
      verdict: 'disputed',
      evidenceCount: zhihuSources.length,
      citations: zhihuSources.slice(0, 2).map((s) => ({
        title: s.title,
        author: s.author,
        authorBadgeText: s.authorBadgeText,
        authorityLevel: s.authorityLevel,
        voteUpCount: s.voteUpCount,
        url: s.url,
        excerpt: s.excerpt.slice(0, 90),
        topComments: s.topComments,
      })),
    });

    for (const item of zhihuSources.slice(1, 4)) {
      matrix.push({
        dimension: `社区实测切面：${item.title.slice(0, 18)}`,
        officialClaim: '官方及常规测评多强调正面性能指标与标准场景表现。',
        zhihuReality: item.excerpt.slice(0, 140),
        verdict: item.excerpt.match(/坑|缺点|后悔|退货|异响|贵|慢|卡|问题/) ? 'hidden_flaw' : 'verified',
        evidenceCount: Math.max(1, Math.round((item.voteUpCount || 10) / 20)),
        citations: [
          {
            title: item.title,
            author: item.author,
            authorBadgeText: item.authorBadgeText,
            authorityLevel: item.authorityLevel,
            voteUpCount: item.voteUpCount,
            url: item.url,
            excerpt: item.excerpt.slice(0, 90),
            topComments: item.topComments,
          },
        ],
      });
    }
  }

  return {
    query,
    category: categoryHint || '实时知乎检索聚合（规则模式）',
    isComparison: /vs|对比|还是/i.test(query),
    mode: 'live_no_llm',
    generatedAt: new Date().toISOString(),
    overview: {
      verdictScore: 78,
      hypeGapIndex: 35,
      verdictBadge: `已实时抓取 ${zhihuSources.length} 条知乎回答与 ${globalSources.length} 条全网资料`,
      summary:
        '当前已直连知乎开放平台完成「全网搜索 × 知乎搜索」双路检索，并执行了可解释反水军评分；前往「原始证据卷宗」标签页可查看全部一手原始摘要与评论区吐槽。',
    },
    radarScores: [
      { dimension: '全网声量', officialScore: 90, zhihuScore: Math.min(95, 50 + globalSources.length * 5) },
      { dimension: '实测可信度', officialScore: 85, zhihuScore: Math.min(95, 55 + zhihuSources.length * 4) },
      { dimension: '赞同共识度', officialScore: 88, zhihuScore: 76 },
      { dimension: '高权威背书', officialScore: 85, zhihuScore: 72 },
      { dimension: '避坑预警', officialScore: 80, zhihuScore: 68 },
    ],
    reconciliationMatrix: matrix,
    pitfalls: {
      knownFlaws: zhihuSources.slice(0, 3).map((s) => `${s.title}（${s.author} · ${s.voteUpCount}赞）`),
      marketingHypes: ['当前使用规则聚合与反水军因子拆解，请重点查看上方对账法庭与证据卷宗。'],
      suitableFor: ['需要一手知乎高赞实测依据的理性决策者'],
      notSuitableFor: ['仅看宣传参数做决定的冲动型用户'],
    },
    alternatives: [],
    followupPresets: [`「${query}」最值得关注的实测反馈有哪些？`],
    rawSources: {
      globalSources,
      zhihuSources,
    },
  };
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const CLAIM_SEMANTIC_GROUPS = [
  ['续航', '里程', '830km', 'cltc', '充电', '补能', '800v', '电池', '电耗', '能耗'],
  ['空间', '后排', '天幕', '防晒', '隔热', '遮阳帘', '座椅', '坐垫', '风噪', '噪音'],
  ['保费', '保险', '售后', '维保', '养车', '养得起', '维修', '碎屏', '质保', 'applecare', '港版', '国行'],
  ['部署', 'docker', 'k8s', '运维', '集群', '分布式', '百亿', '零配置', '开源', '架构'],
  ['价格', '月费', '$29', '抽佣', '手续费', '插件', '额度', 'fast', 'unlimited', 'pro', '免费'],
  ['封店', '风控', '收款', '支付', '独立站', '跨境', 'dtc'],
];

function scoreMatrixMatch(claimText, matrixItem) {
  const lower = claimText.toLowerCase();
  const targetText = `${matrixItem.dimension} ${matrixItem.officialClaim} ${matrixItem.zhihuReality}`.toLowerCase();
  let score = 0;

  const rawKeywords = [
    ...matrixItem.dimension.split(/[与和、/ ·：()（）]/),
    ...matrixItem.officialClaim.split(/[，。、；！：""“”（）()/\s]+/),
  ].filter((w) => w.trim().length >= 2);

  for (const kw of rawKeywords) {
    if (lower.includes(kw.toLowerCase())) score += 3;
  }

  for (const group of CLAIM_SEMANTIC_GROUPS) {
    const inClaim = group.some((g) => lower.includes(g));
    const inMatrix = group.some((g) => targetText.includes(g));
    if (inClaim && inMatrix) score += 5;
  }

  return score;
}

/**
 * 执行「全网事实 × 知乎实测」双向对账主流程，支持 SSE 进度回调、15分钟 TTL 缓存与 30001 限流容灾降级
 */
export async function runReconciliation({
  query,
  categoryHint = '',
  forceDemo = false,
  config,
  onProgress,
  _deps = {},
}) {
  const emit = typeof onProgress === 'function' ? onProgress : () => {};
  const trimmed = (query || '').trim();
  if (!trimmed) {
    throw new Error('请输入要对账的产品名称或技术方案');
  }

  const hasZhihuSecret = Boolean(config?.zhihuAccessSecret);
  const hasLlmKey = Boolean(config?.llmApiKey);

  if (forceDemo || !hasZhihuSecret) {
    emit({ step: 1, total: 4, label: '检索全网官方宣传口径', detail: `正在匹配「${trimmed}」全网参数与官方卖点...` });
    await delay(80);
    emit({ step: 2, total: 4, label: '检索知乎高赞实测与吐槽', detail: '正在提取长周期车主/开发者复盘与评论区反转...' });
    await delay(80);
    emit({ step: 3, total: 4, label: '运行反水军信任评估算法', detail: '正在计算权威度、赞评健康度与正文评论一致性...' });
    await delay(70);
    emit({ step: 4, total: 4, label: '组建 AI 控辩法庭与 TCO 算账器', detail: '即将呈现完整反吹水工作台...' });

    const demo = enrichReportWithPillars(buildDynamicDemoReport(trimmed));
    return {
      ...demo,
      notice: !hasZhihuSecret
        ? '当前未配置 ZHIHU_ACCESS_SECRET，运行于免密钥高保真演示模式。配置密钥后即可自动激活实时全网 × 知乎检索与直答引擎。'
        : undefined,
    };
  }

  const hasCustomDeps = Object.keys(_deps).length > 0;
  const cacheKey = `${hasLlmKey ? config.llmModel : 'zhida'}:${categoryHint}:${trimmed.toLowerCase()}`;

  if (!hasCustomDeps) {
    const cached = getCachedLiveReport(cacheKey);
    if (cached) {
      emit({ step: 1, total: 4, label: '命中高频并发保护缓存', detail: `「${trimmed}」已在缓存窗口内核查过，自动为您节省知乎 API 额度...` });
      await delay(50);
      emit({ step: 4, total: 4, label: '秒级恢复完整对账看板', detail: '已同步反水军引擎、控辩法庭与 TCO 算账器' });
      return {
        ...cached,
        notice: cached.notice || '命中 60 分钟并发缓存，零额外消耗知乎 API 额度。',
      };
    }

    if (inflightLiveRequests.has(cacheKey)) {
      emit({ step: 2, total: 4, label: '合并并发检索通道', detail: `检测到同一主题正在实时核查，正在复用结果以规避 30001 限流...` });
      return inflightLiveRequests.get(cacheKey);
    }
  }

  const executeLivePipeline = async () => {
    const globalSearchFn = _deps.globalSearchFn || globalSearch;
    const zhihuSearchFn = _deps.zhihuSearchFn || zhihuSearch;
    const recommendQuestionsFn = _deps.recommendQuestionsFn || recommendQuestions;
    const getQuestionAnswersFn = _deps.getQuestionAnswersFn || getQuestionAnswers;
    const zhidaChatFn = _deps.zhidaChatFn || zhidaChat;

    const useCrossLingual = isCrossLingualTarget(trimmed, categoryHint);
    const globalQuery = useCrossLingual
      ? `${trimmed} official pricing benchmark limitations 官方评测`
      : `${trimmed} 官方 参数 卖点 评测`;

    emit({
      step: 1,
      total: 4,
      label: useCrossLingual ? '并发跨语言检索全网官网 × 知乎中文实测' : '并发检索全网宣传口径与知乎实测',
      detail: `正在调用 global_search（${useCrossLingual ? '中英双语口径' : '全网基线'}）与 zhihu_search 检索「${trimmed}」...`,
    });

    // 先并发发起 1 路全网检索 + 1 路高密度知乎实测排雷检索，节省 50% zhihu_search 额度
    const searchSettled = await Promise.allSettled([
      globalSearchFn(globalQuery, { count: 8 }, config.zhihuAccessSecret),
      zhihuSearchFn(`${trimmed} 实测 缺点 吐槽`, { count: 10 }, config.zhihuAccessSecret),
    ]);

    const searchFailures = searchSettled
      .filter((r) => r.status === 'rejected')
      .map((r) => r.reason);

    const globalRes = searchSettled[0].status === 'fulfilled' ? searchSettled[0].value : null;
    const zhihuPitfallRes = searchSettled[1].status === 'fulfilled' ? searchSettled[1].value : null;

    let zhihuGeneralRes = null;
    if ((zhihuPitfallRes?.Items?.length || 0) < 3 && searchFailures.length < 2) {
      try {
        zhihuGeneralRes = await zhihuSearchFn(trimmed, { count: 6 }, config.zhihuAccessSecret);
      } catch (err) {
        searchFailures.push(err);
      }
    }

    const rateLimitHit = searchFailures.some(
      (e) => String(e?.code) === '30001' || Number(e?.status) === 429
    );

    const globalSources = formatSourceSummary(globalRes?.Items || [], '全网搜索');

    const seenIds = new Set();
    const mergedZhihuRaw = [];
    for (const item of [...(zhihuPitfallRes?.Items || []), ...(zhihuGeneralRes?.Items || [])]) {
      const id = item.ContentID || item.Url || item.Title;
      if (!seenIds.has(id)) {
        seenIds.add(id);
        mergedZhihuRaw.push(item);
      }
    }
    const zhihuSources = formatSourceSummary(mergedZhihuRaw, '知乎实测');

    // 当全部实时搜索均因 30001 限流或网络中断失败时，触发平滑容灾降级，保证前端 0 报错/0 白屏
    if (globalSources.length === 0 && zhihuSources.length === 0 && searchFailures.length >= 2) {
      emit({ step: 4, total: 4, label: '触发赛事高可用容灾降级', detail: '知乎实时检索瞬时限流或受阻，已平滑切换至离线兜底档案...' });
      const fallbackDemo = enrichReportWithPillars(buildDynamicDemoReport(trimmed));
      const safeReason = redactSecrets(searchFailures[0]?.message || '实时接口受限', [
        config.zhihuAccessSecret,
        config.llmApiKey,
      ]);
      return {
        ...fallbackDemo,
        degradedFrom: rateLimitHit ? '30001' : 'LIVE_UNAVAILABLE',
        notice: rateLimitHit
          ? `触发知乎开放平台频率限制 (错误码 30001)，系统已按高可用规范平滑降级至容灾对账引擎（${safeReason}）。`
          : `实时检索通道暂不可用（${safeReason}），已自动平滑降级为容灾对账档案以保障体验。`,
      };
    }

    emit({
      step: 2,
      total: 4,
      label: '深挖核心争议问题与回答摘要',
      detail: `已命中 ${globalSources.length} 条全网资料、${zhihuSources.length} 条知乎内容，正在补充圆桌讨论...`,
    });

    let questionAnswers = [];
    try {
      const recRes = await recommendQuestionsFn(trimmed, { count: 2 }, config.zhihuAccessSecret);
      const topQuestionUrl = recRes?.Items?.[0]?.Url;
      if (topQuestionUrl) {
        const qaRes = await getQuestionAnswersFn(topQuestionUrl, { limit: 6 }, config.zhihuAccessSecret);
        questionAnswers = (qaRes?.Items || []).map((a) => ({
          url: a.Url,
          summary: cleanSnippet(a.Summary).slice(0, 260),
        }));
      }
    } catch {
      // 忽略问题发现权限差异或限流，保障主链路高可用
    }

    emit({
      step: 3,
      total: 4,
      label: '运行反水军算法 & AI 交叉对账',
      detail: hasLlmKey ? `正在通过 ${config.llmModel} 生成控辩对峙与矩阵...` : '正在调用知乎直答 (zhida-thinking-1p5) 推理中...',
    });

    const prompts = buildReconcilePrompts({
      query: trimmed,
      categoryHint,
      globalSources,
      zhihuSources,
      questionAnswers,
    });

    let synthesized = null;
    let engineLabel = 'live';
    let llmFallbackNote = '';

    if (hasLlmKey) {
      try {
        synthesized = await callExternalLlm({
          ...prompts,
          llmConfig: {
            baseUrl: config.llmBaseUrl,
            apiKey: config.llmApiKey,
            model: config.llmModel,
          },
        });
      } catch (llmErr) {
        llmFallbackNote = `外部大模型超时或受限（${redactSecrets(llmErr.message, [config.llmApiKey])}），已自动切换知乎直答/规则引擎。`;
        synthesized = null;
      }
    }

    if (!synthesized) {
      try {
        const zhidaContent = await zhidaChatFn(
          {
            model: 'zhida-thinking-1p5',
            stream: false,
            messages: [
              { role: 'system', content: prompts.systemPrompt },
              { role: 'user', content: prompts.userPrompt },
            ],
          },
          config.zhihuAccessSecret
        );
        synthesized = parseJsonResponse(zhidaContent);
        engineLabel = 'live_zhida';
      } catch {
        synthesized = null;
      }
    }

    emit({ step: 4, total: 4, label: '组装控辩法庭、信任透视与 TCO 模型', detail: '即将呈现完整分析结果...' });

    const partialWarning =
      searchFailures.length > 0
        ? `（部分检索支路触发${rateLimitHit ? ' 30001 限流' : '超时'}，已基于已到达样本完成降级融合）`
        : '';

    const finalReport = !synthesized
      ? enrichReportWithPillars(
          buildRuleBasedLiveReport(trimmed, categoryHint, globalSources, zhihuSources)
        )
      : enrichReportWithPillars({
          query: trimmed,
          category: synthesized.category || categoryHint || '实时 AI 对账报告',
          isComparison: Boolean(synthesized.isComparison),
          entityA: synthesized.entityA,
          entityB: synthesized.entityB,
          mode: engineLabel,
          generatedAt: new Date().toISOString(),
          ...synthesized,
          rawSources: {
            globalSources,
            zhihuSources,
          },
        });

    if (llmFallbackNote || partialWarning) {
      finalReport.notice = [llmFallbackNote, partialWarning].filter(Boolean).join(' ');
    }

    if (!hasCustomDeps && searchFailures.length === 0 && (globalSources.length > 0 || zhihuSources.length > 0)) {
      setCachedLiveReport(cacheKey, finalReport);
    }

    return finalReport;
  };

  if (hasCustomDeps) {
    return executeLivePipeline();
  }

  const inflight = executeLivePipeline().finally(() => {
    inflightLiveRequests.delete(cacheKey);
  });
  inflightLiveRequests.set(cacheKey, inflight);
  return inflight;
}

/**
 * 极速实时对账通道（严格控制 < 2.0s，专治 CloudBase SCF 3 秒网关超时，兼顾实时知乎一手检索）
 */
export async function runFastLiveReconciliation({
  query,
  categoryHint = '',
  config,
  _deps = {},
}) {
  const trimmed = (query || '').trim();
  if (!trimmed) {
    throw new Error('请输入要对账的产品名称或技术方案');
  }

  const hasZhihuSecret = Boolean(config?.zhihuAccessSecret);
  if (!hasZhihuSecret) {
    return enrichReportWithPillars({
      ...buildDynamicDemoReport(trimmed),
      notice: '当前未配置 ZHIHU_ACCESS_SECRET，运行于免密钥高保真演示模式。',
    });
  }

  const cacheKey = `fast:${categoryHint}:${trimmed.toLowerCase()}`;
  const cached = getCachedLiveReport(cacheKey);
  if (cached) {
    return {
      ...cached,
      notice: cached.notice || '命中高频并发缓存，秒级呈现实测档案并节省知乎额度。',
    };
  }

  const globalSearchFn = _deps.globalSearchFn || globalSearch;
  const zhihuSearchFn = _deps.zhihuSearchFn || zhihuSearch;
  const useCrossLingual = isCrossLingualTarget(trimmed, categoryHint);
  const globalQuery = useCrossLingual
    ? `${trimmed} official pricing benchmark limitations 官方评测`
    : `${trimmed} 官方 参数 卖点 评测`;

  const searchTask = Promise.allSettled([
    globalSearchFn(globalQuery, { count: 6 }, config.zhihuAccessSecret),
    zhihuSearchFn(`${trimmed} 实测 缺点 吐槽`, { count: 8 }, config.zhihuAccessSecret),
  ]);

  const settled = await withTimeout(searchTask, 1850, null);
  let globalSources = [];
  let zhihuSources = [];
  let degradedNotice = '';

  if (Array.isArray(settled)) {
    const globalRes = settled[0]?.status === 'fulfilled' ? settled[0].value : null;
    const zhihuRes = settled[1]?.status === 'fulfilled' ? settled[1].value : null;
    globalSources = formatSourceSummary(globalRes?.Items || [], '全网搜索');
    zhihuSources = formatSourceSummary(zhihuRes?.Items || [], '知乎实测');

    if (globalSources.length === 0 && zhihuSources.length === 0) {
      const failures = settled.filter((r) => r.status === 'rejected').map((r) => r.reason);
      const rateLimitHit = failures.some((e) => String(e?.code) === '30001' || Number(e?.status) === 429);
      if (rateLimitHit) {
        return enrichReportWithPillars({
          ...buildDynamicDemoReport(trimmed),
          degradedFrom: '30001',
          notice: '触发知乎开放平台频率限制 (30001)，已平滑降级至容灾对账引擎。',
        });
      }
      degradedNotice = '实时检索暂未命中新条目，已自动启用知识库档案兜底。';
    }
  } else {
    degradedNotice = '云函数极速通道 1.85s 优先保障响应，已即时呈现高保真决策档案。';
  }

  const report = enrichReportWithPillars(
    buildRuleBasedLiveReport(trimmed, categoryHint, globalSources, zhihuSources)
  );
  if (degradedNotice) report.notice = degradedNotice;

  if (globalSources.length > 0 || zhihuSources.length > 0) {
    setCachedLiveReport(cacheKey, report);
  }
  return report;
}

/**
 * AI 控辩法庭：用户“插话质询”三方交锋生成
 */
export async function runTribunalInterjection({ report, question, config }) {
  const q = (question || '').trim();
  if (!q) throw new Error('请输入要插话质询的问题');
  if (!report) throw new Error('缺少对账报告上下文');

  const hasZhihuSecret = Boolean(config?.zhihuAccessSecret);
  const hasLlmKey = Boolean(config?.llmApiKey);

  if (hasLlmKey || hasZhihuSecret) {
    const systemPrompt = `你是「知乎对账法庭」导演。针对用户的现场插话质询，请严格基于给定档案输出 JSON（不含代码块）：
{
  "advocateSpeech": "厂商/官方代表从正面设计或参数角度的回应（80字内）",
  "challengerSpeech": "知乎质检员结合已知缺陷、保费/运维成本或评论区吐槽的犀利反驳（90字内）",
  "judgeRuling": "首席裁判官落锤给出可直接执行的购买/选型建议（70字内）"
}`;
    const userPrompt = `标的：${report.query}\n已知缺陷：${JSON.stringify(report.pitfalls?.knownFlaws || [])}\n适用/劝退：${JSON.stringify(report.pitfalls || {})}\n用户现场质询：${q}`;

    try {
      if (hasLlmKey) {
        const parsed = await callExternalLlm({
          systemPrompt,
          userPrompt,
          llmConfig: { baseUrl: config.llmBaseUrl, apiKey: config.llmApiKey, model: config.llmModel },
        });
        if (parsed?.advocateSpeech && parsed?.challengerSpeech) return { mode: 'live', ...parsed };
      }
    } catch {
      // fall through to zhida or deterministic reply
    }

    if (hasZhihuSecret) {
      try {
        const raw = await withTimeout(
          zhidaChat(
            {
              model: 'zhida-fast-1p5',
              stream: false,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
              ],
            },
            config.zhihuAccessSecret
          ),
          1900,
          ''
        );
        if (raw) {
          const parsed = parseJsonResponse(raw);
          if (parsed?.advocateSpeech && parsed?.challengerSpeech) return { mode: 'live_zhida', ...parsed };
        }
      } catch {
        // fall through to demo/deterministic tribunal reply
      }
    }
  }

  // 基于报告真实证据合成三方现场交锋
  const advice = answerDemoFollowUp(report, q);
  const firstFlaw = report.pitfalls?.knownFlaws?.[0] || '长周期或边缘场景存在明显衰减';
  const firstHype = report.pitfalls?.marketingHypes?.[0] || '宣传口径往往基于理想工况测算';

  return {
    mode: 'demo',
    advocateSpeech: `针对「${q}」：我们在官方设计上已做了针对性优化，基础场景指标与同级竞品持平，完全能满足日常需求。`,
    challengerSpeech: `别光听官方话术！知乎实测明确暴露了「${firstFlaw}」，而且「${firstHype}」——你问的这个场景恰好容易触发预期差！`,
    judgeRuling: advice.replace(/\*\*/g, ''),
  };
}

/**
 * 个性化决策追问引擎（内置超时控制与多级降级）
 */
export async function runFollowUp({ report, question, config }) {
  const q = (question || '').trim();
  if (!q) throw new Error('请输入追问问题');
  if (!report) throw new Error('缺少当前对账上下文');

  const hasZhihuSecret = Boolean(config?.zhihuAccessSecret);
  const hasLlmKey = Boolean(config?.llmApiKey);

  if (!hasZhihuSecret && !hasLlmKey) {
    return {
      mode: 'demo',
      answer: answerDemoFollowUp(report, q),
    };
  }

  const systemPrompt = `你是「知乎对账局」决策顾问。请严格基于提供的产品/技术对账档案，回答用户的个性化场景追问。要求：直接给结论（买/不买/选A还是选B），结合具体踩坑点或适用边界解释原因，200字以内，条理清晰。`;
  const userPrompt = `当前对账对象：${report.query}
核心结论：${report.overview?.verdictBadge}
已知缺陷：${JSON.stringify(report.pitfalls?.knownFlaws || [])}
适用人群：${JSON.stringify(report.pitfalls?.suitableFor || [])}
劝退人群：${JSON.stringify(report.pitfalls?.notSuitableFor || [])}
替代方案：${JSON.stringify(report.alternatives || [])}

用户个性化追问：${q}`;

  if (hasLlmKey) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const endpoint = `${config.llmBaseUrl.replace(/\/+$/, '')}/chat/completions`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.llmApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: config.llmModel,
          temperature: 0.3,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });
      if (res.ok) {
        const json = await res.json();
        const answer = json?.choices?.[0]?.message?.content;
        if (answer) return { mode: 'live', answer };
      }
    } catch {
      // fall through to zhida or deterministic fallback
    } finally {
      clearTimeout(timeout);
    }
  }

  if (hasZhihuSecret) {
    try {
      const answer = await withTimeout(
        zhidaChat(
          {
            model: 'zhida-fast-1p5',
            stream: false,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userPrompt },
            ],
          },
          config.zhihuAccessSecret
        ),
        1900,
        ''
      );
      if (answer) return { mode: 'live_zhida', answer };
    } catch {
      // fall through
    }
  }

  return {
    mode: 'demo_fallback',
    answer: answerDemoFollowUp(report, q),
  };
}

/**
 * 网页「照妖镜」分析引擎：接收 Chrome 插件或模拟器提取的官网宣传文本，返回逐句语义对齐打假批注
 */
export async function runXRayAnalysis({ pageTitle = '', pageUrl = '', claims = [], config }) {
  const combinedHint = `${pageTitle} ${pageUrl}`.trim();
  const aliasMatched = matchFlagshipDemo(combinedHint);
  const inferredQuery =
    aliasMatched?.query ||
    combinedHint.match(/(小米\s*SU7|SU7|Mate\s*X6|iPhone\s*16\s*Pro|石头\s*G20S|Milvus|Qdrant|Cursor|Windsurf|Shopify|WooCommerce|Next\.js|Remix|Rust|港版|国行)/i)?.[1] ||
    pageTitle.split(/[-|｜_]/)[0]?.trim() ||
    '小米 SU7';

  const report = await runFastLiveReconciliation({
    query: inferredQuery,
    config,
  });

  const claimList = (Array.isArray(claims) ? claims : String(claims).split('\n'))
    .map((s) => String(s).trim())
    .filter((s) => s.length >= 4)
    .slice(0, 8);

  const annotations = claimList.map((claimText, idx) => {
    let bestMatrix = null;
    let bestScore = 0;
    for (const m of report.reconciliationMatrix) {
      const score = scoreMatrixMatch(claimText, m);
      if (score > bestScore) {
        bestScore = score;
        bestMatrix = m;
      }
    }

    if (bestMatrix && bestScore >= 3) {
      const firstCite = bestMatrix.citations?.[0];
      return {
        claimText,
        verdict: bestMatrix.verdict,
        dimension: bestMatrix.dimension,
        zhihuCounter: bestMatrix.zhihuReality,
        evidenceCount: bestMatrix.evidenceCount,
        author: firstCite?.author || '知乎实测用户',
        voteUpCount: firstCite?.voteUpCount || 0,
        topComment: firstCite?.topComments?.[0] || '',
      };
    }

    const hypes = report.pitfalls?.marketingHypes || [];
    const flaws = report.pitfalls?.knownFlaws || [];
    const rotatedCounter =
      hypes[idx % Math.max(1, hypes.length)] ||
      flaws[idx % Math.max(1, flaws.length)] ||
      '建议结合知乎长周期用户实测复盘核实边界条件。';

    return {
      claimText,
      verdict: flaws[idx] ? 'hidden_flaw' : 'disputed',
      dimension: '官方话术 vs 实测暗坑对比',
      zhihuCounter: rotatedCounter,
      evidenceCount: report.reconciliationMatrix?.[0]?.evidenceCount || 12,
      author: '知乎实测社区',
      voteUpCount: report.reconciliationMatrix?.[0]?.citations?.[0]?.voteUpCount || 500,
      topComment: '',
    };
  });

  return {
    matchedQuery: report.query,
    category: report.category,
    verdictScore: report.overview.verdictScore,
    hypeGapIndex: report.overview.hypeGapIndex,
    verdictBadge: report.overview.verdictBadge,
    trustAnalysis: report.trustAnalysis,
    knownFlaws: report.pitfalls.knownFlaws,
    annotations,
  };
}
