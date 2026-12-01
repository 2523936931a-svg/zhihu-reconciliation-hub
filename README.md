# 知乎对账局 · AI 消费与技术选型反吹水决策看板

> **知乎黑客松 S3 · 湾区共创季** 参赛作品（赛道一：`AI × 知识与探索`）

**知乎对账局** 是一套融合了 **「Chrome 网页照妖镜插件 × 可解释反水军算法 × AI 控辩法庭 × 隐性成本 TCO 算账器 × 湾区共创专场」** 的全方位决策核查工作台。面对全网泛滥的公关软文与营销滤镜，通过**「全网官方宣传 × 知乎一线实测」**双向对账，帮用户真正看清预期落差、已知暗坑与真实持有账单。

---

## 五大核心亮点（冠军级融合架构）

1. **Chrome 网页「照妖镜」侧边栏扩展（[chrome-extension/](file:///c:/Users/Administrator/Desktop/各类比赛/知乎黑客松大赛/chrome-extension)）+ Web 实验室**
   - 浏览小米官网、京东商品页、Shopify 定价页或 GitHub 主页时，一键抓取网页核心营销卖点（DOM 文本），**直接在原网页宣传大字旁注射知乎实测打假批注**；Web 端支持一键复制公网后端地址联动扩展插件。
2. **可解释「反水军与情绪反转引擎」+ 跨语言口径对账（[server/trustEngine.mjs](file:///c:/Users/Administrator/Desktop/各类比赛/知乎黑客松大赛/server/trustEngine.mjs)）**
   - 拒绝让大模型拍脑袋打分！直接基于知乎接口原生返回的 `AuthorityLevel`、`AuthorBadgeText`、`VoteUpCount`、`CommentCount`、`CommentInfoList` 等结构化字段，从**答主权威度、正文 vs 评论区反转度、赞评互动健康度、长期实测时间跨度**四个维度透明计算出「样本可信度」与「吹水指数」。
   - 针对技术栈与湾区跨境出海标的自动并发对比**海外英文官网口径 × 知乎中文社区实测**，直观呈现跨语言预期差。
3. **AI 控辩对峙法庭（[src/components/TribunalView.tsx](file:///c:/Users/Administrator/Desktop/各类比赛/知乎黑客松大赛/src/components/TribunalView.tsx)）**
   - 把枯燥表格转化为高张力的三方庭审质证：🟠 **官方宣传代表** 陈述参数 → 🔵 **知乎退货/踩坑质检员** 甩出拆机/保费/运维反证与评论区神吐槽 → ⚖️ **首席裁判官** 落锤定性；并支持用户当庭「插话质询」。
4. **隐性总拥有成本（TCO）算账器（[src/components/TcoCalculator.tsx](file:///c:/Users/Administrator/Desktop/各类比赛/知乎黑客松大赛/src/components/TcoCalculator.tsx)）**
   - 算清官方绝口不提的“真金白银账”：如新能源车 3 年高保费/遮阳帘配件/胎耗，独立站插件月费与第三方 2% 交易抽佣，向量库自建多节点云主机与运维人力折算。
5. **湾区共创专场 & 社区众测回流闭环**
   - 内置**「湾区共创专场」**（*港版 vs 国行数码购机陷阱*、*湾区出海独立站 Shopify vs WooCommerce* 等 10 大行业旗舰案例）；支持知友众测投票、实测弹幕补充及**一键生成「知乎避坑回答草稿」**，反哺知乎内容生态。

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
- 仅配置 `ZHIHU_ACCESS_SECRET`（从 [知乎开放平台个人中心](https://developer.zhihu.com/profile) 申请），即可自动驱动**全网搜索 + 知乎搜索 + 热榜 + 问题发现 + 知乎直答 (`zhida-thinking-1p5`)** 全链路！
- 如同时配置 `LLM_API_KEY`，则优先使用指定大模型进行结构化聚类。

### 3. 加载 Chrome 网页照妖镜插件
1. 打开 Chrome 浏览器地址栏输入 `chrome://extensions/` 并开启右上角 **开发者模式**；
2. 点击 **加载已解压的扩展程序**，选择本项目下的 `chrome-extension/` 文件夹；
3. 浏览任意官网/电商/GitHub 页面时点击插件图标打开侧边栏，点击「扫描当前页面」即可现场打假！

### 4. 运行自动化测试与 8 项合规自检
```bash
npm test
npm run doctor
```

---

## 安全合规与高可用特性（对照 S3 赛事红线）
- **零密钥泄露防线**：`ZHIHU_ACCESS_SECRET` 严格仅在服务端代理使用；`.gitignore` 强制排除 `.env`，所有错误信息均经 `redactSecrets` 过滤。
- **限流 `30001` 平滑降级与缓存**：内置 15 分钟 TTL 并发去重缓存，并在知乎开放平台触发 `30001` 限流/超时/外部 LLM 异常时自动执行多级平滑降级 + React `ErrorBoundary` 兜底，保证评委零崩溃、零白屏。

## 部署说明（适配知乎 AiWorks / CloudBase / Docker 云主机）
本项目采用无外部数据库写入的 **React + Vite + Node.js (Express)** 单体全栈架构，支持以下任意一种方式 3 分钟内获得公网链接：
1. **容器化一键部署（内置 `Dockerfile` 与 `.dockerignore`）**：
   ```bash
   docker build -t zhihu-reconciliation-hub .
   docker run -p 3001:3001 -e ZHIHU_ACCESS_SECRET=你的密钥 zhihu-reconciliation-hub
   ```
   可直接部署到 CloudBase 云托管、Railway、Render、Zeabur 或任意云服务器；`.dockerignore` 已严格排除 `.env` 与 `.git`。
2. **知乎 AiWorks / Node 直接托管**：运行 `npm install && npm run build && npm start`（或配置环境变量 `ZHIHU_ACCESS_SECRET`、`PORT`）。
3. **录制视频 & 路演脚本**：参见 [docs/演示视频与路演脚本.md](file:///c:/Users/Administrator/Desktop/各类比赛/知乎黑客松大赛/docs/演示视频与路演脚本.md) 与 [docs/产品说明计划书.md](file:///c:/Users/Administrator/Desktop/各类比赛/知乎黑客松大赛/docs/产品说明计划书.md)。
