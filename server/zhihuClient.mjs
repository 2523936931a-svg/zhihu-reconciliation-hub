/**
 * 知乎开放平台 HTTP API 客户端
 * 严格对齐知乎开放平台官方 HTTP 协议文档 (references/http-api.md)：
 * - 全网搜索: GET /api/v1/content/global_search
 * - 知乎搜索: GET /api/v1/content/zhihu_search
 * - 知乎热榜: GET /api/v1/content/hot_list (Query: Limit)
 * - 问题推荐: GET /api/v1/user/question_recommendations
 * - 回答摘要: GET /api/v1/content/question_answers
 * - 知乎直答: POST /v1/chat/completions
 * - 额度查询: GET /api/v1/quota
 *
 * 安全规范：所有 Access Secret 仅在服务端使用，绝不返回前端或写入日志。
 */

const BASE_API_URL = 'https://developer.zhihu.com/api/v1';
const ZHIDA_API_URL = 'https://developer.zhihu.com/v1/chat/completions';

/**
 * 严格脱敏任意文本中的 Bearer Token、sk- 密钥及已知环境变量凭证
 */
export function redactSecrets(input, extraSecrets = []) {
  let output = String(input ?? '');
  for (const s of extraSecrets) {
    const trimmed = String(s || '').trim();
    if (trimmed.length >= 4) {
      output = output.split(trimmed).join('[REDACTED]');
    }
  }
  return output
    .replace(/Bearer\s+[A-Za-z0-9._\-=/+]+/gi, 'Bearer [REDACTED]')
    .replace(/sk-[A-Za-z0-9_\-]{8,}/g, 'sk-[REDACTED]');
}

export class ZhihuApiError extends Error {
  constructor(message, code, status = 500) {
    super(message);
    this.name = 'ZhihuApiError';
    this.code = code;
    this.status = status;
  }
}

function buildAuthHeaders(accessSecret) {
  return {
    Authorization: `Bearer ${accessSecret}`,
    'X-Request-Timestamp': Math.floor(Date.now() / 1000).toString(),
    'Content-Type': 'application/json',
  };
}

async function requestZhihuGet(path, params = {}, accessSecret) {
  if (!accessSecret) {
    throw new ZhihuApiError('未配置 ZHIHU_ACCESS_SECRET', 'NO_SECRET', 401);
  }

  const url = new URL(`${BASE_API_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const res = await fetch(url.toString(), {
      method: 'GET',
      headers: buildAuthHeaders(accessSecret),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      throw new ZhihuApiError(`知乎接口 HTTP 异常 (${res.status})`, res.status === 429 ? '30001' : 'HTTP_ERROR', res.status);
    }

    if (data.Code !== 0) {
      const codeMap = {
        10001: '请求参数非法',
        20001: '知乎 Access Secret 鉴权失败，请检查凭证是否有效',
        30001: '知乎开放平台 API 触发频率限制或当日额度已耗尽',
        90001: '知乎开放平台内部请求失败',
      };
      const rawMsg = codeMap[data.Code] || data.Message || `知乎接口返回错误码 ${data.Code}`;
      throw new ZhihuApiError(redactSecrets(rawMsg, [accessSecret]), String(data.Code), data.Code === 30001 ? 429 : 400);
    }

    return data.Data;
  } catch (err) {
    if (err instanceof ZhihuApiError) throw err;
    if (err.name === 'AbortError') {
      throw new ZhihuApiError('知乎开放平台请求超时，请稍后重试', 'TIMEOUT', 504);
    }
    throw new ZhihuApiError(`网络请求失败: ${redactSecrets(err.message, [accessSecret])}`, 'NETWORK_ERROR', 502);
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * 全网搜索 API
 */
export async function globalSearch(query, { count = 10, searchDB = 'all', filter = '' } = {}, accessSecret) {
  return requestZhihuGet(
    '/content/global_search',
    { Query: query, Count: Math.min(20, Math.max(1, count)), SearchDB: searchDB, Filter: filter },
    accessSecret
  );
}

/**
 * 知乎站内搜索 API
 */
export async function zhihuSearch(query, { count = 10 } = {}, accessSecret) {
  return requestZhihuGet(
    '/content/zhihu_search',
    { Query: query, Count: Math.min(10, Math.max(1, count)) },
    accessSecret
  );
}

/**
 * 知乎热榜 API (官方参数为 Limit，返回 Data.Items[{ Title, Url, ThumbnailUrl, Summary }])
 */
export async function getHotList({ limit = 20 } = {}, accessSecret) {
  return requestZhihuGet(
    '/content/hot_list',
    { Limit: Math.min(30, Math.max(1, limit)) },
    accessSecret
  );
}

/**
 * 问题发现 API：根据主题推荐知乎讨论问题
 */
export async function recommendQuestions(query, { count = 5 } = {}, accessSecret) {
  const params = { Count: Math.min(20, Math.max(1, count)) };
  if (query && query.trim()) {
    params.Query = query.trim();
  }
  return requestZhihuGet('/user/question_recommendations', params, accessSecret);
}

/**
 * 获取问题下的回答摘要 API
 */
export async function getQuestionAnswers(questionUrl, { offset = 0, limit = 10 } = {}, accessSecret) {
  return requestZhihuGet(
    '/content/question_answers',
    { QuestionUrl: questionUrl, Offset: offset, Limit: Math.min(50, Math.max(1, limit)) },
    accessSecret
  );
}

/**
 * 知乎直答 API（支持 zhida-fast-1p5 / zhida-thinking-1p5 / zhida-agent）
 * 仅凭 ZHIHU_ACCESS_SECRET 即可驱动深度分析与追问，无需额外大模型密钥
 */
export async function zhidaChat(
  { messages, model = 'zhida-thinking-1p5', stream = false },
  accessSecret
) {
  if (!accessSecret) {
    throw new ZhihuApiError('未配置 ZHIHU_ACCESS_SECRET', 'NO_SECRET', 401);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50000);

  try {
    const res = await fetch(ZHIDA_API_URL, {
      method: 'POST',
      headers: buildAuthHeaders(accessSecret),
      body: JSON.stringify({ model, messages, stream }),
      signal: controller.signal,
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data) {
      throw new ZhihuApiError(`知乎直答接口异常 (${res.status})`, res.status === 429 ? '30001' : 'ZHIDA_HTTP_ERROR', res.status);
    }
    if (data.error) {
      const code = String(data.error.code || 'ZHIDA_ERROR');
      const msg = redactSecrets(data.error.message || '知乎直答返回错误', [accessSecret]);
      throw new ZhihuApiError(msg, code, code === '30001' ? 429 : 400);
    }

    return data?.choices?.[0]?.message?.content || '';
  } catch (err) {
    if (err instanceof ZhihuApiError) throw err;
    if (err.name === 'AbortError') {
      throw new ZhihuApiError('知乎直答请求超时', 'TIMEOUT', 504);
    }
    throw new ZhihuApiError(`知乎直答请求失败: ${redactSecrets(err.message, [accessSecret])}`, 'NETWORK_ERROR', 502);
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * 额度查询 API（不消耗业务额度）
 */
export async function getQuota(accessSecret) {
  return requestZhihuGet(
    '/quota',
    { APIIDs: 'global_search,zhihu_search,hot_list,zhida_openai,question_discovery' },
    accessSecret
  );
}
