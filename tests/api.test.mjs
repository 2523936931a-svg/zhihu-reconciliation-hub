import test from 'node:test';
import assert from 'node:assert/strict';
import {
  runReconciliation,
  runFastLiveReconciliation,
  runFollowUp,
  runTribunalInterjection,
  runXRayAnalysis,
  clearReconcileCache,
  parseJsonResponse,
} from '../server/reconcileEngine.mjs';
import {
  buildDynamicDemoReport,
  buildTcoModelForReport,
  matchFlagshipDemo,
} from '../server/demoData.mjs';
import { analyzeTrustSignals } from '../server/trustEngine.mjs';
import { runSystemSelfCheck } from '../server/selfCheck.mjs';
import { ZhihuApiError, redactSecrets } from '../server/zhihuClient.mjs';
import { seedCrowdVoteForQuery } from '../server/index.mjs';

test('analyzeTrustSignals detects comment inversion and shill anomalies deterministically', () => {
  const trust = analyzeTrustSignals(
    [
      {
        title: '闭眼入神车，遥遥领先天花板',
        excerpt: '彻底解决一切问题，完美无敌。',
        authorityLevel: '1',
        authorBadgeText: '',
        voteUpCount: 520,
        commentCount: 2,
        topComments: ['别信正文！全是踩坑和劝退，买完就后悔！'],
      },
      {
        title: '提车半年8000公里拆机复盘',
        excerpt: '实测续航扎实但后排较短。',
        authorityLevel: '4',
        authorBadgeText: '领域高权威答主',
        voteUpCount: 1500,
        commentCount: 120,
        topComments: ['确实，客观实测'],
      },
    ],
    [{ verdict: 'exaggerated' }, { verdict: 'hidden_flaw' }]
  );

  assert.equal(trust.shillWarningCount, 1);
  assert.equal(trust.inversionCount, 1);
  assert.equal(trust.factors.length, 4);
  assert.ok(trust.computedHypeIndex > 35);
});

test('matchFlagshipDemo resolves GBA special presets and aliases', () => {
  const gbaPhone = matchFlagshipDemo('港版和国行怎么选');
  assert.ok(gbaPhone);
  assert.equal(gbaPhone.query, '港版 vs 国行数码（湾区购机）');

  const gbaStore = matchFlagshipDemo('Shopify');
  assert.ok(gbaStore);
  assert.equal(gbaStore.query, 'Shopify vs WooCommerce（湾区出海）');
});

test('runReconciliation enriches report with TrustAnalysis, TribunalRounds, and TcoModel', async () => {
  const steps = [];
  const report = await runReconciliation({
    query: '小米 SU7',
    config: { zhihuAccessSecret: '', llmApiKey: '', llmBaseUrl: '', llmModel: '' },
    onProgress: (p) => steps.push(p),
  });
  assert.equal(steps.length, 4);
  assert.ok(report.trustAnalysis);
  assert.ok(Array.isArray(report.tribunalRounds) && report.tribunalRounds.length >= 3);
  assert.ok(report.tcoModel && report.tcoModel.sliders.length >= 2);
});

test('runTribunalInterjection produces 3-party courtroom exchange', async () => {
  const report = buildDynamicDemoReport('Milvus vs Qdrant');
  const exchange = await runTribunalInterjection({
    report,
    question: '2个人小团队用得起分布式吗？',
    config: { zhihuAccessSecret: '', llmApiKey: '' },
  });
  assert.ok(exchange.advocateSpeech);
  assert.ok(exchange.challengerSpeech);
  assert.ok(exchange.judgeRuling);
});

test('runXRayAnalysis scans webpage claims cleanly via semantic alignment', async () => {
  const result = await runXRayAnalysis({
    pageTitle: '小米汽车官网 · SU7',
    pageUrl: 'https://www.xiaomiev.com/su7',
    claims: ['全景天幕防晒隔热 99.9%，无需遮阳帘', 'CLTC 最高 830km 超长续航'],
    config: { zhihuAccessSecret: '', llmApiKey: '' },
  });
  assert.equal(result.matchedQuery, '小米 SU7');
  assert.equal(result.annotations.length, 2);
  assert.ok(result.annotations[1].dimension.includes('续航'));
  assert.ok(result.knownFlaws.length >= 2);

  const gbaXray = await runXRayAnalysis({
    pageTitle: '香港百老汇港版 iPhone 16 Pro 优惠',
    pageUrl: 'https://www.apple.com/hk/iphone-16-pro/',
    claims: ['支持 Apple Intelligence AI 功能，全网保修无忧'],
    config: { zhihuAccessSecret: '', llmApiKey: '' },
  });
  assert.equal(gbaXray.matchedQuery, '港版 vs 国行数码（湾区购机）');
});

test('runFollowUp generates targeted advice in demo mode', async () => {
  const report = buildDynamicDemoReport('小米 SU7');
  const res = await runFollowUp({
    report,
    question: '我预算有限，保费和维保成本高吗？',
    config: { zhihuAccessSecret: '', llmApiKey: '' },
  });
  assert.equal(res.mode, 'demo');
  assert.ok(res.answer.includes('成本') || res.answer.includes('保费'));
});

test('runReconciliation gracefully degrades on 30001 rate limit and redacts secrets', async () => {
  clearReconcileCache();
  const reject30001 = () =>
    Promise.reject(new ZhihuApiError('限流 30001 Bearer sk-mysecret123', '30001', 429));
  const report = await runReconciliation({
    query: '小米 SU7',
    config: { zhihuAccessSecret: 'mysecret123', llmApiKey: '' },
    _deps: { globalSearchFn: reject30001, zhihuSearchFn: reject30001 },
  });
  assert.equal(report.degradedFrom, '30001');
  assert.ok(report.notice.includes('30001'));
  assert.equal(report.notice.includes('mysecret123'), false);
  assert.equal(redactSecrets('Bearer tok_xyz sk-secretkey999', ['tok_xyz']).includes('tok_xyz'), false);
});

test('buildTcoModelForReport provides tailored models for all flagship cases', () => {
  const cursorTco = buildTcoModelForReport({ query: 'Cursor vs Windsurf' });
  assert.equal(cursorTco.compareMode, true);
  assert.ok(cursorTco.title.includes('AI IDE'));

  const g20sTco = buildTcoModelForReport({ query: '石头 G20S 扫地机器人' });
  assert.equal(g20sTco.basePrice, 5399);
});

test('parseJsonResponse strips <think> tags and fenced markdown cleanly', () => {
  const raw = `<think>分析下官方话术与实测差异 {临时思考}</think>\n\`\`\`json\n{"category":"评测","overview":{"verdictScore":82}}\n\`\`\``;
  const parsed = parseJsonResponse(raw);
  assert.equal(parsed.category, '评测');
  assert.equal(parsed.overview.verdictScore, 82);
});

test('runReconciliation conserves zhihu_search quota when first search returns enough items', async () => {
  let zhihuCalls = 0;
  const report = await runReconciliation({
    query: 'TestProduct',
    config: { zhihuAccessSecret: 'mock_sec', llmApiKey: '' },
    _deps: {
      globalSearchFn: async () => ({ Items: [{ Title: 'Official', ContentText: 'Specs', Url: 'https://example.com' }] }),
      zhihuSearchFn: async () => {
        zhihuCalls += 1;
        return {
          Items: [
            { Title: 'A', ContentText: '实测不错但略贵', Url: 'https://zhihu.com/1', AuthorName: 'u1', AuthorityLevel: '3', VoteUpCount: 100, CommentCount: 10, CommentInfoList: [] },
            { Title: 'B', ContentText: '踩坑提醒', Url: 'https://zhihu.com/2', AuthorName: 'u2', AuthorityLevel: '2', VoteUpCount: 50, CommentCount: 8, CommentInfoList: [] },
            { Title: 'C', ContentText: '长期复盘', Url: 'https://zhihu.com/3', AuthorName: 'u3', AuthorityLevel: '4', VoteUpCount: 200, CommentCount: 20, CommentInfoList: [] },
          ],
        };
      },
      recommendQuestionsFn: async () => ({ Items: [] }),
      zhidaChatFn: async () => '{"category":"实测","isComparison":false,"overview":{"verdictScore":80,"hypeGapIndex":25,"verdictBadge":"ok","summary":"ok"},"radarScores":[{"dimension":"A","officialScore":90,"zhihuScore":80},{"dimension":"B","officialScore":90,"zhihuScore":80},{"dimension":"C","officialScore":90,"zhihuScore":80}],"reconciliationMatrix":[{"dimension":"性能","officialClaim":"好","zhihuReality":"稳","verdict":"verified","evidenceCount":3,"citations":[]}],"pitfalls":{"knownFlaws":["贵"],"marketingHypes":["无敌"],"suitableFor":["开发者"],"notSuitableFor":["小白"]},"alternatives":[],"followupPresets":[]}',
    },
  });
  assert.equal(zhihuCalls, 1);
  assert.equal(report.mode, 'live_zhida');
  assert.equal(report.crossLingualInsights?.enabled, true);
  assert.ok(Array.isArray(report.crossLingualInsights?.bilingualKeywords));
});

test('runReconciliation attaches cross-lingual insights for global/tech targets', async () => {
  const cursorReport = await runReconciliation({
    query: 'Cursor vs Windsurf',
    config: { zhihuAccessSecret: '', llmApiKey: '' },
  });
  assert.equal(cursorReport.crossLingualInsights?.enabled, true);
  assert.ok(cursorReport.crossLingualInsights?.overseasBaseline);

  const su7Report = await runReconciliation({
    query: '小米 SU7',
    config: { zhihuAccessSecret: '', llmApiKey: '' },
  });
  assert.equal(su7Report.crossLingualInsights?.enabled, false);
});

test('seedCrowdVoteForQuery returns tailored distinct community polls per topic', () => {
  const su7Votes = seedCrowdVoteForQuery('小米 SU7');
  const milvusVotes = seedCrowdVoteForQuery('Milvus vs Qdrant');
  assert.notEqual(su7Votes.worthIt, milvusVotes.worthIt);
  assert.notDeepEqual(su7Votes.notes, milvusVotes.notes);
});

test('runFastLiveReconciliation finishes quickly and merges live Zhihu citations with flagship depth', async () => {
  clearReconcileCache();
  const report = await runFastLiveReconciliation({
    query: 'Shopify vs WooCommerce（湾区出海）',
    config: { zhihuAccessSecret: 'mock_sec', llmApiKey: '' },
    _deps: {
      globalSearchFn: async () => ({ Items: [{ Title: 'Shopify Official', ContentText: '$29/mo', Url: 'https://shopify.com' }] }),
      zhihuSearchFn: async () => ({
        Items: [
          {
            Title: '真实出海账单复盘',
            ContentText: '国内主体抽佣 2% 加上插件月费肉痛。',
            Url: 'https://www.zhihu.com/question/999',
            AuthorName: '真实卖家A',
            AuthorBadgeText: '跨境电商答主',
            AuthorityLevel: '4',
            VoteUpCount: 999,
            CommentCount: 88,
            CommentInfoList: [{ Content: '确实要注意香港主体合规' }],
          },
        ],
      }),
    },
  });
  assert.equal(report.mode, 'live_no_llm');
  assert.equal(report.crossLingualInsights?.enabled, true);
  assert.equal(report.rawSources?.zhihuSources?.[0]?.url, 'https://www.zhihu.com/question/999');
  assert.ok(report.reconciliationMatrix.length >= 2);
});

test('runSystemSelfCheck runs all 8 compliance and safety checks cleanly', async () => {
  const sc = await runSystemSelfCheck({ zhihuAccessSecret: '', llmApiKey: '' });
  assert.equal(sc.ok, true);
  assert.equal(sc.checks.length, 8);
  assert.equal(sc.checks.find((c) => c.id === 'pipeline-probe').status, 'pass');
  assert.equal(sc.checks.find((c) => c.id === 'chrome-ext').status, 'pass');
  assert.equal(sc.checks.find((c) => c.id === 'repo-gitignore').status, 'pass');
  assert.equal(sc.checks.find((c) => c.id === 'rate-limit-resilience').status, 'pass');
});
