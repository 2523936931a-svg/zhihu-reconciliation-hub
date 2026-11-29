import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getHotList, getQuota, ZhihuApiError, redactSecrets } from './zhihuClient.mjs';
import { DEMO_HOT_TOPICS, PRESET_CATEGORIES, XRAY_DEMO_PAGES } from './demoData.mjs';
import {
  runReconciliation,
  runFollowUp,
  runTribunalInterjection,
  runXRayAnalysis,
} from './reconcileEngine.mjs';
import { runSystemSelfCheck } from './selfCheck.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3001);

// 内存众测共创票仓（无数据库依赖，兼容知乎 AiWorks 部署）
const crowdVotesStore = new Map();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function getServerConfig() {
  return {
    zhihuAccessSecret: (process.env.ZHIHU_ACCESS_SECRET || '').trim(),
    llmBaseUrl: (process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1').trim(),
    llmApiKey: (process.env.LLM_API_KEY || '').trim(),
    llmModel: (process.env.LLM_MODEL || 'deepseek-chat').trim(),
  };
}

/**
 * 健康检查与运行模式状态（绝不返回任何密钥）
 */
app.get('/api/status', (_req, res) => {
  const cfg = getServerConfig();
  let mode = 'demo';
  if (cfg.zhihuAccessSecret) {
    mode = cfg.llmApiKey ? 'live' : 'live_zhida';
  }
  res.json({
    ok: true,
    zhihuConfigured: Boolean(cfg.zhihuAccessSecret),
    llmConfigured: Boolean(cfg.llmApiKey),
    mode,
    model: cfg.llmApiKey ? cfg.llmModel : cfg.zhihuAccessSecret ? 'zhida-thinking-1p5' : 'demo-simulator',
    presetCategories: PRESET_CATEGORIES,
    xrayDemoPages: XRAY_DEMO_PAGES,
  });
});

/**
 * 全系统 6 项深度自检接口
 */
app.get('/api/self-check', async (_req, res) => {
  const cfg = getServerConfig();
  const report = await runSystemSelfCheck(cfg);
  res.status(report.ok ? 200 : 500).json(report);
});

const DEMO_QUOTA_ITEMS = [
  { APIID: 'global_search', APIName: '全网搜索', TotalQuota: 5000, TotalUsed: 12, RemainingQuota: 4988 },
  { APIID: 'zhihu_search', APIName: '知乎搜索', TotalQuota: 5000, TotalUsed: 18, RemainingQuota: 4982 },
  { APIID: 'hot_list', APIName: '知乎热榜', TotalQuota: 100, TotalUsed: 3, RemainingQuota: 97 },
  { APIID: 'zhida_openai', APIName: '知乎直答', TotalQuota: 100, TotalUsed: 5, RemainingQuota: 95 },
  { APIID: 'question_discovery', APIName: '问题发现', TotalQuota: 500, TotalUsed: 8, RemainingQuota: 492 },
];

const HOT_LIST_CACHE_TTL_MS = 30 * 60 * 1000;
let hotTopicsCache = null;

/**
 * 查询知乎开放平台当日实时额度（异常时平滑降级展示，绝不泄露密钥）
 */
app.get('/api/quota', async (_req, res) => {
  const cfg = getServerConfig();
  if (!cfg.zhihuAccessSecret) {
    return res.json({
      mode: 'demo',
      items: DEMO_QUOTA_ITEMS,
    });
  }

  try {
    const data = await getQuota(cfg.zhihuAccessSecret);
    return res.json({ mode: 'live', items: data || [] });
  } catch (err) {
    return res.json({
      mode: 'demo_fallback',
      warning: redactSecrets(err.message, [cfg.zhihuAccessSecret, cfg.llmApiKey]),
      items: DEMO_QUOTA_ITEMS,
    });
  }
});

/**
 * 获取适合对账的知乎热榜推荐选题（内置 30 分钟缓存防刷新耗尽额度）
 */
function safeErr(err, cfg) {
  return redactSecrets(err?.message || '服务处理异常', [cfg?.zhihuAccessSecret, cfg?.llmApiKey]);
}

app.get('/api/hot-topics', async (_req, res) => {
  const cfg = getServerConfig();
  if (!cfg.zhihuAccessSecret) {
    return res.json({ mode: 'demo', topics: DEMO_HOT_TOPICS });
  }

  if (hotTopicsCache && Date.now() - hotTopicsCache.cachedAt < HOT_LIST_CACHE_TTL_MS) {
    return res.json({ mode: 'live', cached: true, topics: hotTopicsCache.topics });
  }

  try {
    const data = await getHotList({ limit: 15 }, cfg.zhihuAccessSecret);
    const rawItems = data?.Items || [];
    const items = rawItems.slice(0, 8).map((item, idx) => ({
      id: `live-hot-${idx}`,
      title: item.Title || '知乎热榜话题',
      category: '知乎热榜 · 实时话题',
      heat: `热榜 Top ${idx + 1}`,
      query: (item.Title || '').replace(/[？?！!].*$/, '').slice(0, 28),
      tag: '实时热榜',
      url: item.Url || '',
      summary: item.Summary || '',
    }));

    const topics = items.length > 0 ? items : DEMO_HOT_TOPICS;
    if (items.length > 0) {
      hotTopicsCache = { topics, cachedAt: Date.now() };
    }
    return res.json({
      mode: 'live',
      topics,
    });
  } catch (err) {
    if (hotTopicsCache?.topics?.length) {
      return res.json({
        mode: 'live',
        cached: true,
        warning: safeErr(err, cfg),
        topics: hotTopicsCache.topics,
      });
    }
    return res.json({
      mode: 'demo_fallback',
      warning: safeErr(err, cfg),
      topics: DEMO_HOT_TOPICS,
    });
  }
});

/**
 * 同步接口：执行「全网事实 × 知乎实测」双向对账
 */
app.post('/api/reconcile', async (req, res) => {
  const { query, categoryHint, forceDemo } = req.body || {};
  const cfg = getServerConfig();

  try {
    const report = await runReconciliation({
      query,
      categoryHint,
      forceDemo: Boolean(forceDemo),
      config: cfg,
    });
    return res.json({ ok: true, report });
  } catch (err) {
    const status = err instanceof ZhihuApiError ? err.status : 500;
    return res.status(status).json({
      ok: false,
      error: safeErr(err, cfg) || '对账分析失败，请稍后重试',
      code: err.code || 'RECONCILE_ERROR',
    });
  }
});

/**
 * 流式 SSE 接口：实时推送对账各阶段进度并输出最终报告
 */
app.post('/api/reconcile/stream', async (req, res) => {
  const { query, categoryHint, forceDemo } = req.body || {};
  const cfg = getServerConfig();

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (eventName, payload) => {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  try {
    const report = await runReconciliation({
      query,
      categoryHint,
      forceDemo: Boolean(forceDemo),
      config: cfg,
      onProgress: (progress) => sendEvent('progress', progress),
    });
    sendEvent('done', { ok: true, report });
  } catch (err) {
    sendEvent('error', {
      ok: false,
      error: safeErr(err, cfg) || '对账分析失败',
      code: err.code || 'RECONCILE_ERROR',
    });
  } finally {
    res.end();
  }
});

/**
 * AI 控辩法庭：用户插话质询接口
 */
app.post('/api/tribunal/interject', async (req, res) => {
  const { report, question } = req.body || {};
  const cfg = getServerConfig();
  try {
    const exchange = await runTribunalInterjection({ report, question, config: cfg });
    return res.json({ ok: true, exchange });
  } catch (err) {
    return res.status(400).json({ ok: false, error: safeErr(err, cfg) || '质询失败' });
  }
});

/**
 * 个性化场景追问接口
 */
app.post('/api/followup', async (req, res) => {
  const { report, question } = req.body || {};
  const cfg = getServerConfig();
  try {
    const result = await runFollowUp({ report, question, config: cfg });
    return res.json({ ok: true, ...result });
  } catch (err) {
    return res.status(400).json({ ok: false, error: safeErr(err, cfg) || '追问失败' });
  }
});

/**
 * 网页照妖镜接口（供 Chrome 扩展与 Web 端照妖镜模拟器统一调用）
 */
app.post('/api/xray', async (req, res) => {
  const { pageTitle, pageUrl, claims } = req.body || {};
  const cfg = getServerConfig();
  try {
    const result = await runXRayAnalysis({ pageTitle, pageUrl, claims, config: cfg });
    return res.json({ ok: true, result });
  } catch (err) {
    return res.status(400).json({ ok: false, error: safeErr(err, cfg) || '照妖镜解析失败' });
  }
});

/**
 * 知乎众测共创投票与实测弹幕补充
 */
function getVoteBucket(query) {
  const key = String(query || '').trim() || 'default';
  if (!crowdVotesStore.has(key)) {
    crowdVotesStore.set(key, {
      worthIt: 28,
      pitfall: 19,
      notes: [
        '实测补充：买前先来这里跑一遍对账确实省掉不少踩坑交学费的钱。',
      ],
    });
  }
  return crowdVotesStore.get(key);
}

app.get('/api/crowd-vote', (req, res) => {
  const bucket = getVoteBucket(req.query.query);
  res.json({ ok: true, ...bucket });
});

app.post('/api/crowd-vote', (req, res) => {
  const { query, voteType, note } = req.body || {};
  const bucket = getVoteBucket(query);
  if (voteType === 'worthIt') bucket.worthIt += 1;
  if (voteType === 'pitfall') bucket.pitfall += 1;
  if (note && String(note).trim()) {
    bucket.notes = [String(note).trim().slice(0, 100), ...bucket.notes].slice(0, 10);
  }
  res.json({ ok: true, ...bucket });
});

// 全局安全错误处理（脱敏拦截，绝不泄露服务端凭证或原始堆栈）
app.use((err, _req, res, _next) => {
  const cfg = getServerConfig();
  res.status(err?.status || 500).json({
    ok: false,
    error: safeErr(err, cfg),
    code: 'SERVER_ERROR',
  });
});

// 生产环境托管 Vite 静态构建产物（支持 AiWorks / CloudBase / 单体部署）
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  app.listen(PORT, () => {
    console.log(`[知乎对账局] 后端服务已启动: http://localhost:${PORT}`);
  });
}

export { app };
