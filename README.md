# 知乎对账局 · AI 消费与技术选型反吹水决策看板

> **知乎黑客松 S3 · 湾区共创季** 参赛作品（赛道一：`AI × 知识与探索 · 社区 × 知识发现`）

[![赛道一](https://img.shields.io/badge/知乎黑客松_S3-赛道一_AI×知识与探索-0066ff.svg)](https://hackathon-s3.event.zhihu.com/)
[![前端栈](https://img.shields.io/badge/Frontend-React_19_+_TypeScript_+_Vite_6-3178c6.svg)](#系统架构与技术栈)
[![后端栈](https://img.shields.io/badge/Backend-Node.js_20_+_Express-339933.svg)](#系统架构与技术栈)
[![测试](https://img.shields.io/badge/Tests-14%2F14_Passing-16a34a.svg)](#4-运行自动化测试与-8-项合规自检)
[![合规自检](https://img.shields.io/badge/Doctor-8%2F8_Compliance_PASS-16a34a.svg)](#安全合规与高可用特性对照-s3-赛事红线)

- **在线体验（知乎 AI Works）**：https://www.zhihu.com/project/detail/819
- **黑客松参赛作品页**：https://www.zhihu.com/hackathon/project/60129?activity_code=zhihu_hackathon_2026_p3

**知乎对账局** 是一套融合了 **「Chrome 网页照妖镜插件 × 可解释反水军算法 × 跨语言口径对账 × AI 控辩法庭 × 隐性成本 TCO 算账器」** 的全方位决策核查工作台。面对全网泛滥的公关软文与营销滤镜，通过**「全网官方宣传 × 知乎一线实测」**双向对账，帮用户看清预期落差、已知暗坑与真实持有账单。

---

## 五大核心亮点（差异化架构）

1. **Chrome 网页「照妖镜」侧边栏扩展（[`chrome-extension/`](chrome-extension/)）+ Web 实验室 + 一键打包下载**
   - 浏览小米官网、京东商品页、Shopify 定价页或 GitHub 主页时，一键抓取网页核心营销卖点（DOM 文本），**直接在原网页宣传大字旁注射知乎实测打假批注**；Web 端内置照妖镜实验室，支持**一键下载 `zhihu-xray-chrome-extension.zip`**（[`public/chrome-extension.zip`](public/chrome-extension.zip)）及一键复制部署地址联动扩展插件。
2. **可解释「反水军与情绪反转引擎」+ 跨语言口径对账（[`server/trustEngine.mjs`](server/trustEngine.mjs)）**
   - 拒绝让大模型拍脑袋打分！直接基于知乎接口原生返回的 `AuthorityLevel`、`AuthorBadgeText`、`VoteUpCount`、`CommentCount`、`CommentInfoList` 等结构化字段，从**答主权威度、正文 vs 评论区反转度、赞评互动健康度、长期实测时间跨度**四个维度透明计算出「样本可信度」与「吹水指数」。
   - 针对技术栈与湾区跨境出海标的自动并发对比**海外英文官网口径 × 知乎中文社区实测**，直观呈现跨语言预期差。
3. **AI 控辩对峙法庭（[`src/components/TribunalView.tsx`](src/components/TribunalView.tsx)）**
   - 把枯燥表格转化为高张力的三方庭审质证：🟠 **官方宣传代表** 陈述参数 → 🔵 **知乎退货/踩坑质检员** 甩出拆机/保费/运维反证与评论区神吐槽 → ⚖️ **首席裁判官** 落锤定性；并支持用户当庭「插话质询」。
4. **隐性总拥有成本（TCO）算账器（[`src/components/TcoCalculator.tsx`](src/components/TcoCalculator.tsx)）**
   - 算清官方绝口不提的“真金白银账”：如新能源车 3 年高保费/遮阳帘配件/胎耗，独立站插件月费与第三方 2% 交易抽佣，向量库自建多节点云主机与运维人力折算（内置自研无 `eval` CSP 安全表达式解析器）。
5. **湾区共创专场 & 社区众测回流闭环**
   - 内置**「湾区共创专场」**（*港版 vs 国行数码购机陷阱*、*湾区出海独立站 Shopify vs WooCommerce* 等 10 大行业旗舰案例）；支持知友众测投票、实测弹幕补充及**一键生成「知乎避坑回答草稿」**，反哺知乎内容生态。

---

## 系统架构与技术栈

```mermaid
flowchart LR
  U["用户 / 评委浏览器"] --> W["React 19 + TypeScript 工作台<br/>(ErrorBoundary + SVG 雷达/仪表盘)"]
  U --> C["Chrome Manifest V3 插件<br/>(网页照妖镜侧边栏)"]
  W & C --> E["Express 安全代理层<br/>(server/index.mjs)"]
  E --> F["<1s 极速混合通道 / SSE 流式引擎<br/>(server/reconcileEngine.mjs)"]
  F --> T["可解释反水军 4 因子引擎<br/>(server/trustEngine.mjs)"]
  F --> Z["知乎开放平台 6 大 API<br/>(global/zhihu/hot/qa/zhida/quota)"]
```

### 调用的知乎开放平台能力

| 能力 | 接口路径 | 在本作品中的核心作用 |
| :--- | :--- | :--- |
| **全网搜索** | `GET /api/v1/content/global_search` | 检索官方宣传页、媒体通稿与海外英文官网参数基线 |
| **知乎搜索** | `GET /api/v1/content/zhihu_search` | 抓取知乎实测长文、答主权威等级、赞评比与评论区反转吐槽 |
| **知乎热榜** | `GET /api/v1/content/hot_list` | 实时发现今日高争议科技与消费选题（带 30 分钟服务端缓存） |
| **问题发现 & 回答摘要** | `/api/v1/user/question_recommendations` & `question_answers` | 补充圆桌讨论问题下的高赞实测摘要 |
| **知乎直答** | `POST /v1/chat/completions` | 驱动双向对账合成、控辩法庭质询（`zhida-thinking-1p5` / `zhida-fast-1p5`） |
| **额度查询** | `GET /api/v1/quota` | 零耗额实时监控当日剩余调用额度 |

---

## 目录结构

```text
├── chrome-extension/        # Chrome Manifest V3 网页照妖镜侧边栏插件
├── public/                  # 静态资源（含 Chrome 插件一键安装包 chrome-extension.zip）
├── docs/                    # 产品说明计划书 & 2分钟演示/路演脚本
├── scripts/doctor.mjs       # CLI 8项深度自检与合规审计工具
├── server/
│   ├── index.mjs            # Express API 服务与静态托管（含 /api/reconcile/fast）
│   ├── reconcileEngine.mjs  # 极速混合通道、跨语言对齐、SSE 推送与 30001 降级容灾
│   ├── trustEngine.mjs      # 反水军与评论情绪反转确定性打分引擎
│   ├── zhihuClient.mjs      # 知乎开放平台 HTTP 客户端 & redactSecrets 密钥脱敏
│   ├── selfCheck.mjs        # 8 项自动化系统自检探针
│   └── demoData.mjs         # 10 大行业旗舰案例与 TCO 计算模型
├── src/                     # React 19 + TypeScript 前端工作台
└── tests/api.test.mjs       # 14 项自动化单元测试
```

---

## 本地运行 & Chrome 插件加载指南

### 1. 启动 Web 全栈工作台
```bash
npm install
npm run build
npm start
```
访问 `http://localhost:3001` 即可体验完整成品（开发调试运行 `npm run dev`）。

### 2. 配置真实知乎 API（可选，默认自带 10 大案例高保真演示模式）
```bash
cp .env.example .env
```
- 仅配置 `ZHIHU_ACCESS_SECRET`（从 [知乎开放平台个人中心](https://developer.zhihu.com/profile) 申请），即可自动驱动**全网搜索 + 知乎搜索 + 热榜 + 问题发现 + 知乎直答**全链路！
- 如同时配置 `LLM_API_KEY`，则优先使用指定兼容大模型。

### 3. 加载 Chrome 网页照妖镜插件
1. 在 Web 工作台「照妖镜实验室」点击 **一键下载 Chrome 插件 (.zip)**，或直接使用本项目下的 [`chrome-extension/`](chrome-extension/) 文件夹；
2. 打开 Chrome 浏览器地址栏输入 `chrome://extensions/` 并开启右上角 **开发者模式**；
3. 点击 **加载已解压的扩展程序**，选择解压后的插件目录（或 [`chrome-extension/`](chrome-extension/)）；
4. 浏览任意官网/电商/GitHub 页面时点击插件图标打开侧边栏，填入本机或公网部署地址，点击「扫描当前页面」即可现场打假！

### 4. 运行自动化测试与 8 项合规自检
```bash
npm test
npm run doctor
```

---

## 安全合规与高可用特性（对照 S3 赛事红线）
- **零密钥泄露防线**：`ZHIHU_ACCESS_SECRET` 严格仅在服务端代理使用；`.gitignore` 强制排除 `.env`，所有错误信息均经 `redactSecrets` 过滤。
- **3 秒云函数超时免疫 & `30001` 限流平滑降级**：内置 30 分钟热榜缓存 + 60 分钟对账并发去重缓存，并提供 `<1s` 极速混合通道（`/api/reconcile/fast`）及多级降级 + React `ErrorBoundary` 兜底，保证评委零崩溃、零白屏。

## 部署说明（适配知乎 AiWorks / CloudBase / Docker 云主机）
本项目采用无外部数据库写入的 **React + Vite + Node.js (Express)** 单体全栈架构，支持以下任意一种方式 3 分钟内获得公网链接：
1. **容器化一键部署（内置 [`Dockerfile`](Dockerfile) 与 [`.dockerignore`](.dockerignore)）**：
   ```bash
   docker build -t zhihu-reconciliation-hub .
   docker run -p 3001:3001 -e ZHIHU_ACCESS_SECRET=你的密钥 zhihu-reconciliation-hub
   ```
2. **知乎 AiWorks / Node 直接托管**：运行 `npm install && npm run build && npm start`（或配置环境变量 `ZHIHU_ACCESS_SECRET`、`PORT`）。
3. **材料与路演脚本**：参见 [产品说明计划书](docs/产品说明计划书.md) 与 [2 分钟演示视频与路演脚本](docs/演示视频与路演脚本.md)。
