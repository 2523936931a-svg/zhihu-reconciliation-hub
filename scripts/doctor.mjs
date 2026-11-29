import 'dotenv/config';
import { runSystemSelfCheck } from '../server/selfCheck.mjs';

const cfg = {
  zhihuAccessSecret: (process.env.ZHIHU_ACCESS_SECRET || '').trim(),
  llmBaseUrl: (process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1').trim(),
  llmApiKey: (process.env.LLM_API_KEY || '').trim(),
  llmModel: (process.env.LLM_MODEL || 'deepseek-chat').trim(),
};

const result = await runSystemSelfCheck(cfg);
console.log(`\n[知乎对账局 · 系统自检报告] (${result.durationMs}ms)`);
console.log(`结论: ${result.summary}\n`);
for (const c of result.checks) {
  const tag = c.status === 'pass' ? '✅ PASS' : c.status === 'warn' ? '⚠️ WARN' : '❌ FAIL';
  console.log(`${tag} | ${c.name}\n       ${c.detail}`);
}
if (!result.ok) process.exit(1);
