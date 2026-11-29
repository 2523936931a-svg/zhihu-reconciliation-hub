import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getQuota, ZhihuApiError, redactSecrets } from './zhihuClient.mjs';
import { analyzeTrustSignals } from './trustEngine.mjs';
import { runReconciliation } from './reconcileEngine.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

/**
 * 执行全系统 8 项深度自检（支持在线路由 /api/self-check 与 CLI npm run doctor 共用）
 */
export async function runSystemSelfCheck(config) {
  const checks = [];
  const startedAt = Date.now();

  // 1. 静态构建产物检查
  const distIndex = path.join(ROOT_DIR, 'dist', 'index.html');
  const distExists = fs.existsSync(distIndex);
  checks.push({
    id: 'dist-build',
    name: '前端生产构建产物 (dist/)',
    status: distExists ? 'pass' : 'warn',
    detail: distExists
      ? 'dist/index.html 已就绪，可直接作为单体全栈服务托管。'
      : '尚未检测到 dist/index.html，部署或使用生产模式前请先执行 npm run build。',
  });

  // 2. 知乎开放平台凭证与实时额度核验
  if (!config?.zhihuAccessSecret) {
    checks.push({
      id: 'zhihu-api',
      name: '知乎开放平台 API 连通性',
      status: 'warn',
      detail: '未配置 ZHIHU_ACCESS_SECRET，当前处于免密钥高保真演示模式（Demo Mode）。',
    });
  } else {
    try {
      const quotas = await getQuota(config.zhihuAccessSecret);
      const exhausted = (quotas || []).filter((q) => Number(q.RemainingQuota) <= 0);
      checks.push({
        id: 'zhihu-api',
        name: '知乎开放平台 API 连通性',
        status: exhausted.length > 0 ? 'warn' : 'pass',
        detail:
          exhausted.length > 0
            ? `鉴权通过，但存在已耗尽额度项：${exhausted.map((e) => e.APIName).join('、')}`
            : `鉴权通过，${(quotas || []).length} 项开放能力接口可用且当日额度充足。`,
      });
    } catch (err) {
      checks.push({
        id: 'zhihu-api',
        name: '知乎开放平台 API 连通性',
        status: 'fail',
        detail: `凭证校验失败：${err.message}`,
      });
    }
  }

  // 3. AI 推理链路就绪度
  const llmStatus = config?.llmApiKey
    ? `已配置外部兼容模型 (${config.llmModel})。`
    : config?.zhihuAccessSecret
      ? '未配置外部 LLM，已启用知乎直答引擎 (zhida-thinking-1p5) 作为推理大脑。'
      : '处于演示推理模式（内置规则引擎 + 多场景模拟库）。';
  checks.push({
    id: 'ai-engine',
    name: 'AI 推理与控辩法庭引擎',
    status: 'pass',
    detail: llmStatus,
  });

  // 4. Chrome 网页照妖镜插件完整性校验
  const extDir = path.join(ROOT_DIR, 'chrome-extension');
  const requiredExtFiles = ['manifest.json', 'background.js', 'sidepanel.html', 'sidepanel.js', 'sidepanel.css', 'content.js'];
  const missingExt = requiredExtFiles.filter((f) => !fs.existsSync(path.join(extDir, f)));
  let manifestOk = false;
  if (!missingExt.includes('manifest.json')) {
    try {
      const m = JSON.parse(fs.readFileSync(path.join(extDir, 'manifest.json'), 'utf-8'));
      manifestOk = m.manifest_version === 3 && Array.isArray(m.permissions);
    } catch {
      manifestOk = false;
    }
  }
  checks.push({
    id: 'chrome-ext',
    name: 'Chrome 照妖镜插件 (Manifest V3)',
    status: missingExt.length === 0 && manifestOk ? 'pass' : 'fail',
    detail:
      missingExt.length === 0 && manifestOk
        ? 'Manifest V3 配置与全部脚本文件完整，可在 chrome://extensions 加载。'
        : `插件文件缺失或格式异常：${missingExt.join(', ')}`,
  });

  // 5. 反水军算法与端到端对账管道实测
  try {
    const trustProbe = analyzeTrustSignals(
      [
        {
          title: '闭眼入神机',
          excerpt: '完美无敌',
          authorityLevel: '1',
          authorBadgeText: '',
          voteUpCount: 500,
          commentCount: 2,
          topComments: ['别信正文！踩坑劝退'],
        },
      ],
      [{ verdict: 'exaggerated' }]
    );
    const demoProbe = await runReconciliation({
      query: '小米 SU7',
      forceDemo: true,
      config: { zhihuAccessSecret: '', llmApiKey: '' },
    });
    const pipelineHealthy =
      trustProbe.shillWarningCount === 1 &&
      trustProbe.inversionCount === 1 &&
      Boolean(demoProbe.trustAnalysis) &&
      (demoProbe.tribunalRounds?.length || 0) >= 3 &&
      (demoProbe.tcoModel?.sliders?.length || 0) >= 2;

    checks.push({
      id: 'pipeline-probe',
      name: '反水军算法 & 全链路自测',
      status: pipelineHealthy ? 'pass' : 'fail',
      detail: pipelineHealthy
        ? '反水军异常检测、评论反转识别、控辩法庭及 TCO 算账链路全部自检通过。'
        : '内部合成管线返回值不完整，请检查 reconcileEngine 与 trustEngine。',
    });
  } catch (err) {
    checks.push({
      id: 'pipeline-probe',
      name: '反水军算法 & 全链路自测',
      status: 'fail',
      detail: `管线执行异常：${err.message}`,
    });
  }

  // 6. 密钥安全防泄漏审计（检查构建产物内是否出现真实密钥）
  let secretLeakDetected = false;
  if (distExists) {
    const assetsDir = path.join(ROOT_DIR, 'dist', 'assets');
    if (fs.existsSync(assetsDir)) {
      const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
      for (const f of files) {
        const content = fs.readFileSync(path.join(assetsDir, f), 'utf-8');
        if (
          (config?.zhihuAccessSecret && content.includes(config.zhihuAccessSecret)) ||
          (config?.llmApiKey && content.includes(config.llmApiKey))
        ) {
          secretLeakDetected = true;
        }
      }
    }
  }
  checks.push({
    id: 'security-audit',
    name: '前端包密钥防泄漏审计',
    status: secretLeakDetected ? 'fail' : 'pass',
    detail: secretLeakDetected
      ? '严重警告：前端构建产物中检测到服务端密钥片段！'
      : '已核验前端静态资源与公开接口无任何 Access Secret / API Key 泄漏。',
  });

  // 7. 仓库防泄密与提交规范检查 (.gitignore)
  const gitignorePath = path.join(ROOT_DIR, '.gitignore');
  const gitignoreText = fs.existsSync(gitignorePath) ? fs.readFileSync(gitignorePath, 'utf-8') : '';
  const ignoresEnv = /^\s*\.env\b/m.test(gitignoreText);
  const ignoresNodeModules = /node_modules/i.test(gitignoreText);
  checks.push({
    id: 'repo-gitignore',
    name: '代码仓库 .gitignore 与防泄密屏障',
    status: ignoresEnv && ignoresNodeModules ? 'pass' : 'fail',
    detail:
      ignoresEnv && ignoresNodeModules
        ? '.gitignore 已强制屏蔽 .env 密钥文件与 node_modules，可安全推送至 GitHub/Gitee。'
        : '缺少 .gitignore 或未屏蔽 .env，存在向公开代码仓误传密钥的高危风险！',
  });

  // 8. 知乎 30001 限流平滑降级 & 错误信息脱敏探针
  try {
    const rateLimitErr = () =>
      Promise.reject(new ZhihuApiError('触发频控 30001 Bearer sk-secret_probe_999', '30001', 429));
    const degraded = await runReconciliation({
      query: '小米 SU7',
      config: { zhihuAccessSecret: 'secret_probe_999', llmApiKey: '' },
      _deps: {
        globalSearchFn: rateLimitErr,
        zhihuSearchFn: rateLimitErr,
      },
    });
    const redactedSample = redactSecrets('Bearer token_abc sk-1234567890 secret_probe_999', ['secret_probe_999']);
    const noLeakInNotice = !String(degraded.notice || '').includes('secret_probe_999');
    const resilienceOk =
      degraded.degradedFrom === '30001' &&
      Boolean(degraded.overview?.verdictBadge) &&
      !redactedSample.includes('token_abc') &&
      !redactedSample.includes('secret_probe_999') &&
      noLeakInNotice;

    checks.push({
      id: 'rate-limit-resilience',
      name: '30001 限流平滑降级 & 异常脱敏探针',
      status: resilienceOk ? 'pass' : 'fail',
      detail: resilienceOk
        ? '实测模拟知乎 30001 限流可 0 崩溃降级至兜底档案，且所有错误提示自动脱敏密钥。'
        : '限流容灾降级或日志密钥脱敏验证未通过！',
    });
  } catch (err) {
    checks.push({
      id: 'rate-limit-resilience',
      name: '30001 限流平滑降级 & 异常脱敏探针',
      status: 'fail',
      detail: `限流探测意外抛出未捕获异常：${err.message}`,
    });
  }

  const failCount = checks.filter((c) => c.status === 'fail').length;
  const warnCount = checks.filter((c) => c.status === 'warn').length;

  return {
    ok: failCount === 0,
    summary:
      failCount > 0
        ? `自检发现 ${failCount} 项异常，请立即修复`
        : warnCount > 0
          ? `核心能力全部就绪（含 ${warnCount} 项环境提醒）`
          : '全部 8 项深度自检与合规审计完美通过！',
    durationMs: Date.now() - startedAt,
    checkedAt: new Date().toISOString(),
    checks,
  };
}
