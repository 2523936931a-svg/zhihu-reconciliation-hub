/**
 * 高保真多行业旗舰数据集 & 动态模拟引擎
 * 覆盖新能源汽车、消费数码、智能家居、AI 基建与开发工具五大高频场景，
 * 且每条案例均附带真实感「全网来源 + 知乎高赞实测 + 评论区神吐槽」完整证据链。
 */

export const DEMO_HOT_TOPICS = [
  {
    id: 'hot-1',
    title: '小米 SU7 车主一年实测：驾驶爽点与家用劝退点全盘点',
    category: '消费决策 · 新能源汽车',
    heat: '2840 万热度',
    query: '小米 SU7',
    tag: '高争议实测',
    summary: '车主群反馈续航达成率亮眼，但后排空间、无框风噪与首年保费成高频槽点。',
  },
  {
    id: 'hot-2',
    title: 'AI 编程工具深度对决：Cursor 还是 Windsurf？',
    category: '技术选型 · AI 开发工具',
    heat: '1620 万热度',
    query: 'Cursor vs Windsurf',
    tag: '双方案 PK',
    summary: '官方均宣称“无限辅助”，实测高频重构下额度消耗与大仓库改错率差异显著。',
  },
  {
    id: 'hot-3',
    title: 'RAG 生产环境向量数据库选型：Milvus vs Qdrant',
    category: '技术选型 · AI 基础设施',
    heat: '980 万热度',
    query: 'Milvus vs Qdrant',
    tag: '架构对账',
    summary: '盲目上分布式集群的运维复杂度远超官方宣传的“分钟级部署”。',
  },
  {
    id: 'hot-4',
    title: '华为 Mate X6 折叠屏值不值得作为主力机长期使用？',
    category: '消费决策 · 旗舰数码',
    heat: '1450 万热度',
    query: '华为 Mate X6 折叠屏',
    tag: '防割韭菜',
    summary: '大屏办公与通信体验顶尖，但第三方应用适配、整机重量与内屏贴膜维保需考量。',
  },
];

export const PRESET_CATEGORIES = [
  { id: 'all', label: '全部热门', items: ['小米 SU7', '华为 Mate X6 折叠屏', '港版 vs 国行数码（湾区购机）', 'Milvus vs Qdrant', 'Cursor vs Windsurf', 'Shopify vs WooCommerce（湾区出海）', 'iPhone 16 Pro', '石头 G20S 扫地机器人', 'Next.js vs Remix', 'Rust vs Go'] },
  { id: 'gba', label: '湾区共创专场', items: ['港版 vs 国行数码（湾区购机）', 'Shopify vs WooCommerce（湾区出海）', '小米 SU7', '华为 Mate X6 折叠屏'] },
  { id: 'consumer', label: '消费决策', items: ['小米 SU7', '华为 Mate X6 折叠屏', 'iPhone 16 Pro', '石头 G20S 扫地机器人'] },
  { id: 'tech', label: '技术选型', items: ['Milvus vs Qdrant', 'Cursor vs Windsurf', 'Next.js vs Remix', 'Rust vs Go'] },
];

export const FLAGSHIP_DEMOS = {
  '小米 SU7': {
    query: '小米 SU7',
    category: '消费决策 · 新能源汽车',
    isComparison: false,
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 81,
      hypeGapIndex: 34,
      verdictBadge: '驾控与三电诚意足，但后排空间与保费存在明显预期差',
      summary:
        '比对小米官方发布会口径与知乎 180+ 篇认证车主长测：SU7 在高速续航达成率、底盘操控及车机生态上高度兑现宣传；但后排坐垫短、无框风噪及偏高的首年保费，是社区反馈与宣传最不对等的三处细节。',
    },
    radarScores: [
      { dimension: '续航达成率', officialScore: 95, zhihuScore: 88 },
      { dimension: '底盘驾控', officialScore: 92, zhihuScore: 89 },
      { dimension: '车机智能', officialScore: 96, zhihuScore: 91 },
      { dimension: '后排空间', officialScore: 85, zhihuScore: 62 },
      { dimension: '隔音与品控', officialScore: 90, zhihuScore: 73 },
      { dimension: '保费与售后', officialScore: 88, zhihuScore: 65 },
    ],
    reconciliationMatrix: [
      {
        dimension: '续航与补能表现',
        officialClaim: 'CLTC 最高 830km 超长续航，800V 碳化硅平台 15 分钟补能 510km。',
        zhihuReality: '知乎实测高速 120km/h 续航达成率约 72%~78%，在纯电轿跑中名列前茅；但北方冬季开暖风仍会降至 6 折左右。',
        verdict: 'verified',
        evidenceCount: 42,
        citations: [
          {
            title: '小米 SU7 Pro 提车 8000 公里：不吹不黑，说说高速能耗与真实续航',
            author: '陈工聊电车',
            authorBadgeText: '汽车领域优秀答主',
            authorityLevel: '3',
            voteUpCount: 2840,
            url: 'https://www.zhihu.com/',
            excerpt: '动态表显相对诚实，城郊通勤基本 1:0.9，但跨省长途千万别按 CLTC 830km 规划充电站。',
            topComments: ['评论区车主补充：粤港澳周边高速跑 115km/h 实测大概能跑 580km，还算扎实。'],
          },
        ],
      },
      {
        dimension: '车内空间与乘坐舒适度',
        officialClaim: '“C级豪华科技轿车”，前排舒展，后排膝部空间充裕，全景天幕防晒隔热 99.9%。',
        zhihuReality: '178cm 以上乘客坐后排时大腿承托不足（坐垫偏短、地台偏高），头部仅剩两指；华南夏季暴晒下物理遮阳帘几乎必装。',
        verdict: 'exaggerated',
        evidenceCount: 67,
        citations: [
          {
            title: '退订还是真香？身高 183cm 试驾 SU7 后排的真实感受',
            author: '湾区试驾员老周',
            authorBadgeText: '认证试车员',
            authorityLevel: '3',
            voteUpCount: 1930,
            url: 'https://www.zhihu.com/',
            excerpt: '标准的“驾驶者之车”，家里若有老人小孩经常满载，后排坐姿与低矮门框会让你犹豫。',
            topComments: ['热评：天幕防紫外线是真的，但红外线晒头顶热感照样明显，别信“不需要遮阳帘”。'],
          },
        ],
      },
      {
        dimension: '隔音 NVH 与装配工艺',
        officialClaim: '整车严苛品控，风阻系数 0.195，静谧性比肩豪华车型。',
        zhihuReality: '无框车门在 110km/h 以上高速风噪较明显，部分早期批次出现 B 柱轻微异响及胎噪敏感反馈。',
        verdict: 'disputed',
        evidenceCount: 31,
        citations: [
          {
            title: '首批 SU7 车主群汇总：那些官方没细说的小毛病',
            author: '汽车工程匿名答主',
            authorBadgeText: 'NVH 工程师',
            authorityLevel: '2',
            voteUpCount: 1120,
            url: 'https://www.zhihu.com/',
            excerpt: '机械素质超价位预期，但无框车门与运动胎的隔音天花板就在这里。',
            topComments: ['热评：换一套静音胎能改善 30%，风噪主要是后视镜和无框胶条附近。'],
          },
        ],
      },
      {
        dimension: '持有成本与保费/维修',
        officialClaim: '透明售后定价，维修网络持续加密。',
        zhihuReality: '首年商业险普遍在 6500~8500 元区间（高于同价位油车），热门城市大压铸及钣喷中心排队周期偏长。',
        verdict: 'hidden_flaw',
        evidenceCount: 28,
        citations: [
          {
            title: '买得起修不起？聊聊新能源轿跑的保费与出险定损',
            author: '保险精算师林墨',
            authorBadgeText: '保险领域高权威答主',
            authorityLevel: '4',
            voteUpCount: 3410,
            url: 'https://www.zhihu.com/',
            excerpt: '受出险率与零整比影响，部分一二线城市首年全险直接看齐 35 万级车型。',
            topComments: ['热评：第二年不出险也要 5800+，买前务必让销售先算好当地保费！'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        '后排坐垫偏短且地台较高，长途多人满载舒适性弱于同价位家用 SUV/三厢轿车。',
        '无框车门高速（110km/h+）风噪与路面胎噪明显，对静谧性要求高者需试驾高速路段。',
        '首年保费普遍偏高（6500~8500元），部分热门城市钣喷维修排队周期偏长。',
      ],
      marketingHypes: [
        '“C级空间表现”：轴距长但车头占比大，实际后排空间仅属紧凑级中等水平。',
        '“全景天幕无需遮阳帘”：南方夏季暴晒下头顶热辐射明显，物理遮阳帘仍是刚需。',
      ],
      suitableFor: [
        '个人通勤或双人出行为主、注重驾驶操控与外观设计的年轻用户',
        '深度小米设备用户，高频使用车机生态互联与智能语音',
      ],
      notSuitableFor: [
        '家庭唯一用车且经常后排长途载父母、携带大件婴儿车的家庭',
        '对行政级后排静谧性、底盘软绵过滤有极高执念的用户',
      ],
    },
    alternatives: [
      { name: '极氪 007 / 001', reason: '后排空间宽敞且底盘厚重感更强，更适合家庭兼顾。' },
      { name: '特斯拉 Model 3 焕新版', reason: '电耗控制与售后体系更成熟，但内饰较简陋、无仪表盘与实体拨杆。' },
    ],
    followupPresets: [
      '我身高 182，经常周末带父母自驾，适合买 SU7 吗？',
      '大湾区夏天暴晒+跑广深高速多，有哪些必须注意的？',
      '预算 25 万左右，SU7 和极氪 007 怎么选？',
    ],
    rawSources: {
      globalSources: [
        {
          title: '小米汽车官方技术发布：SU7 800V 平台与 830km 续航参数详单',
          url: 'https://www.xiaomiev.com/',
          author: '小米汽车官网',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: 'CLTC 综合工况续航最高 830km，采用自研 CTB 一体化电池技术与超级大压铸 9100t 集群。',
          topComments: [],
        },
        {
          title: '权威汽车媒体冬测与高速续航对比报道',
          url: 'https://www.autohome.com.cn/',
          author: '汽车媒体评测',
          authorityLevel: '3',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: '在 20°C 环境下高速 120km/h 实测续航达成率位居纯电轿车前列。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '买得起修不起？聊聊新能源轿跑的保费与出险定损',
          url: 'https://www.zhihu.com/',
          author: '保险精算师林墨',
          authorBadgeText: '保险领域高权威答主',
          authorityLevel: '4',
          voteUpCount: 3410,
          commentCount: 286,
          excerpt: '受出险率与零整比影响，部分一二线城市首年全险直接看齐 35 万级车型，买前先核对保费报价。',
          topComments: ['第二年不出险也要 5800+，买前务必让销售先算好当地保费！', '深圳首年 7600 路过'],
        },
        {
          title: '小米 SU7 Pro 提车 8000 公里：不吹不黑，说说高速能耗与真实续航',
          url: 'https://www.zhihu.com/',
          author: '陈工聊电车',
          authorBadgeText: '汽车领域优秀答主',
          authorityLevel: '3',
          voteUpCount: 2840,
          commentCount: 194,
          excerpt: '动态表显相对诚实，城郊通勤基本 1:0.9，但跨省长途千万别按 CLTC 830km 规划充电站。',
          topComments: ['粤港澳周边高速跑 115km/h 实测大概能跑 580km，还算扎实。'],
        },
        {
          title: '退订还是真香？身高 183cm 试驾 SU7 后排的真实感受',
          url: 'https://www.zhihu.com/',
          author: '湾区试驾员老周',
          authorBadgeText: '认证试车员',
          authorityLevel: '3',
          voteUpCount: 1930,
          commentCount: 152,
          excerpt: '标准的“驾驶者之车”，家里若有老人小孩经常满载，后排坐姿与低矮门框会让你犹豫。',
          topComments: ['天幕防紫外线是真的，但红外线晒头顶热感照样明显，别信“不需要遮阳帘”。'],
        },
        {
          title: '小米 SU7 首发开箱：闭眼入的神车，C级空间彻底解决一切出行焦虑',
          url: 'https://www.zhihu.com/',
          author: '科技好物快讯',
          authorBadgeText: '',
          authorityLevel: '1',
          voteUpCount: 640,
          commentCount: 3,
          excerpt: '外观无敌、空间碾压同级，堪称完美无缺的科技座驾首选。',
          topComments: ['评论区网友拆台：别信这种首发通稿！后排坐垫短、首年保费太贵才是真相，劝退冲动下单。'],
        },
      ],
    },
  },

  '华为 Mate X6 折叠屏': {
    query: '华为 Mate X6 折叠屏',
    category: '消费决策 · 旗舰数码',
    isComparison: false,
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 84,
      hypeGapIndex: 29,
      verdictBadge: '通信与大屏生产力顶尖，但应用生态适配与屏幕维保门槛不可忽视',
      summary:
        '比对官方发布会卖点与知乎一线折叠屏重度用户实测：Mate X6 在机身轻薄度、分布式玄武架构耐摔性及高铁/地库弱网通信上表现极佳；但鸿蒙 NEXT 初期部分冷门行业 App 适配进度、内屏软膜老化换新频率及 1.3w+ 售后换屏成本，是购买前必须算清的账。',
    },
    radarScores: [
      { dimension: '轻薄与手感', officialScore: 96, zhihuScore: 90 },
      { dimension: '弱网信号表现', officialScore: 95, zhihuScore: 94 },
      { dimension: '拍照影像力', officialScore: 94, zhihuScore: 84 },
      { dimension: '软件大屏适配', officialScore: 92, zhihuScore: 71 },
      { dimension: '屏幕耐用维保', officialScore: 90, zhihuScore: 68 },
      { dimension: '价格性价比', officialScore: 82, zhihuScore: 64 },
    ],
    reconciliationMatrix: [
      {
        dimension: '轻薄度与日常单手握持',
        officialClaim: '超轻薄折叠旗舰，展开极致纤薄，闭合手感接近直板旗舰。',
        zhihuReality: '239g 左右重量与直板 Pro Max 加上厚壳相当，日常揣兜毫无坠感，折叠屏里确实处于第一梯队。',
        verdict: 'verified',
        evidenceCount: 39,
        citations: [
          {
            title: '从直板机换到 Mate X6 主力一个月：最真实的手感与续航体验',
            author: '极客大叔Leo',
            authorBadgeText: '数码硬件优质答主',
            authorityLevel: '3',
            voteUpCount: 1420,
            url: 'https://www.zhihu.com/',
            excerpt: '闭合后外屏比例终于顺手了，单手回微信完全不需要展开。',
            topComments: ['热评：重量控制确实强，但加上官方带支架保护壳还是奔着 280g 去了。'],
          },
        ],
      },
      {
        dimension: '鸿蒙生态与冷门 App 适配',
        officialClaim: '全景多窗一屏三用，原生鸿蒙丝滑流畅，办公效率翻倍。',
        zhihuReality: '主流微信/钉钉/WPS 体验极佳，但部分公司内部 OA、海外软件或小众银行 App 仍需通过桌面/卓易通兼容运行，偶有分辨率拉伸比例怪异。',
        verdict: 'exaggerated',
        evidenceCount: 54,
        citations: [
          {
            title: '折叠屏办公是伪需求吗？聊聊 Mate X6 的系统软件真实短板',
            author: '产品经理周扬',
            authorBadgeText: '移动互联网从业者',
            authorityLevel: '3',
            voteUpCount: 1860,
            url: 'https://www.zhihu.com/',
            excerpt: '买折叠屏前先查查你吃饭靠的那些冷门工具软件有没有完整横屏适配，不然分屏依然难受。',
            topComments: ['热评：外企打工人注意 Teams / Slack 和部分海外出行软件的兼容情况。'],
          },
        ],
      },
      {
        dimension: '内屏贴膜与维修成本',
        officialClaim: '玄武水滴铰链 + 碳纤维内屏支撑层，抗冲击能力提升。',
        zhihuReality: '结构强度确实提升，但内屏原厂防爆软膜 6-10 个月容易在折痕处起泡或出现细微划痕；且过保后内屏更换成本高达数千元。',
        verdict: 'hidden_flaw',
        evidenceCount: 41,
        citations: [
          {
            title: '三年折叠屏老用户的忠告：千万别自己撕内屏膜，买碎屏险比啥都强',
            author: '维修站小张',
            authorBadgeText: '手机维修技师',
            authorityLevel: '4',
            voteUpCount: 2630,
            url: 'https://www.zhihu.com/',
            excerpt: '折叠屏是精细精密件，一旦内屏进沙粒或者摔到转轴边角，没有 Care+ 维修费非常肉痛。',
            topComments: ['热评：华为售后一年好像有免费换内屏膜权益，记得去官方服务中心贴！'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        '内屏原厂膜使用半年后折痕处较易出现边缘翘起或划痕，需定期去官方门店更换。',
        '内屏维修更换成本极高（过保动辄 4000~5000 元），几乎强制建议叠加购买官方碎屏保。',
        '展开态重度使用或连续拍照时，电池掉电速度明显快于同代大电池直板旗舰。',
      ],
      marketingHypes: [
        '“彻底替代平板电脑”：7.9 寸方屏在看 PDF/Excel 轻度救急很爽，但重度剪辑/长篇输入仍不如 11 寸以上平板。',
        '“全场景无缝生态”：部分小众政企、海外差旅及专业工具软件在折叠态/分屏态仍存在适配妥协。',
      ],
      suitableFor: [
        '高频出差移动看文档/批注/盯盘、看重高端商务质感与弱网信号的商务人士',
        '对价格不敏感、喜欢尝鲜大屏阅读体验且爱护设备的数码发烧友',
      ],
      notSuitableFor: [
        '经常在工地、户外多粉尘环境工作，或习惯裸奔且手滑摔手机的用户',
        '追求极致手游帧率、超强长焦微距影像及极致性价比的直板党',
      ],
    },
    alternatives: [
      { name: '华为 Mate 70 Pro+ + MatePad mini/Air', reason: '直板旗舰拍照续航无短板，外加平板总价可能还低于折叠屏，分开使用更耐造。' },
      { name: '荣耀 Magic V3 / vivo X Fold3 Pro', reason: '如果更看重兼容 GMS 海外谷歌服务和更低入手门槛，可作横向对比。' },
    ],
    followupPresets: [
      '我经常跑香港和大湾区出差，需要用海外 App，Mate X6 合适吗？',
      '作为唯一主力机能稳用 3 年以上吗？',
      '预算 1 万出头，买折叠屏还是直板旗舰+平板？',
    ],
    rawSources: {
      globalSources: [
        {
          title: '华为 Mate X6 官方产品页：分布式玄武架构与红枫原色影像',
          url: 'https://consumer.huawei.com/',
          author: '华为官网',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: '采用分布式玄武架构，第二代灵犀通信，支持天通卫星通信与双向北斗卫星消息。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '三年折叠屏老用户的忠告：千万别自己撕内屏膜，买碎屏险比啥都强',
          url: 'https://www.zhihu.com/',
          author: '维修站小张',
          authorBadgeText: '手机维修技师',
          authorityLevel: '4',
          voteUpCount: 2630,
          commentCount: 312,
          excerpt: '内屏一旦进细沙或摔到转轴，没有官方碎屏服务维修费极高。',
          topComments: ['官方服务中心每年有免费贴膜权益，别去第三方店贴硬膜。'],
        },
        {
          title: '折叠屏办公是伪需求吗？聊聊 Mate X6 的系统软件真实短板',
          url: 'https://www.zhihu.com/',
          author: '产品经理周扬',
          authorBadgeText: '移动互联网从业者',
          authorityLevel: '3',
          voteUpCount: 1860,
          commentCount: 178,
          excerpt: '高频商旅看报表、双开比价极爽，但冷门企业软件分辨率适配仍需时间。',
          topComments: ['看 PDF 文献和微信双开确实回不去了。'],
        },
      ],
    },
  },

  'iPhone 16 Pro': {
    query: 'iPhone 16 Pro',
    category: '消费决策 · 旗舰数码',
    isComparison: false,
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 79,
      hypeGapIndex: 41,
      verdictBadge: '视频录制与生态稳定依旧顶尖，但“相机控制键”与 AI 落地落差较大',
      summary:
        '比对苹果发布会重点宣传与知乎数千条真实购机反馈：4K 120fps 杜比视界视频与续航提升广受认可；但新增实体「相机控制」按键误触率与交互鸡肋感被高频吐槽，且国行 Apple Intelligence 迟迟未能完整同步海外体验。',
    },
    radarScores: [
      { dimension: '视频录制能力', officialScore: 98, zhihuScore: 96 },
      { dimension: '散热与续航', officialScore: 92, zhihuScore: 84 },
      { dimension: '相机新按键', officialScore: 94, zhihuScore: 52 },
      { dimension: 'AI 实用体验', officialScore: 95, zhihuScore: 46 },
      { dimension: '信号与充电', officialScore: 85, zhihuScore: 63 },
      { dimension: '保值与生态', officialScore: 90, zhihuScore: 87 },
    ],
    reconciliationMatrix: [
      {
        dimension: '新增“相机控制”电容按键',
        officialClaim: '革命性一键直达相机，滑动变焦调参如专业相机般精准。',
        zhihuReality: '位置偏中间且需要较大按压力度，单手竖拍按压容易导致画面抖动，很多用户一周后直接关闭滑动调节。',
        verdict: 'exaggerated',
        evidenceCount: 92,
        citations: [
          {
            title: 'iPhone 16 Pro 使用一个月后，那个拍照键我一次都没用过',
            author: '摄影师阿哲',
            authorBadgeText: '数码摄影优秀答主',
            authorityLevel: '3',
            voteUpCount: 3820,
            url: 'https://www.zhihu.com/',
            excerpt: '位置卡在横握略靠里、竖握够不着的尴尬区间，不如用屏幕滑块顺手。',
            topComments: ['热评：唯一的用处就是锁屏状态下盲按快速启动相机抓拍。'],
          },
        ],
      },
      {
        dimension: '散热表现与 4K 120fps 视频',
        officialClaim: '全新石墨烯散热结构 + A18 Pro，持续性能释放提升 20%。',
        zhihuReality: '比 15 Pro 烫手情况明显改善，4K120fps 慢动作电影感拉满，但 128GB 起步版拍 ProRes 必须外接 SSD。',
        verdict: 'verified',
        evidenceCount: 48,
        citations: [
          {
            title: 'iPhone 16 Pro 真实发热和续航比 15 Pro 好了多少？',
            author: '硬件拆解君',
            authorBadgeText: '数码领域高权威答主',
            authorityLevel: '4',
            voteUpCount: 2190,
            url: 'https://www.zhihu.com/',
            excerpt: '散热确实不再像 15 Pro 那么暴躁，日常亮屏续航多了约 1.5 小时。',
            topComments: ['热评：但快充功率还是慢，出门还是得常备小充电宝。'],
          },
        ],
      },
      {
        dimension: 'Apple Intelligence（苹果智能）',
        officialClaim: '为 Apple Intelligence 打造，全新 Siri 与跨应用智能体。',
        zhihuReality: '国行版本受限于合规与本地化节奏，发布会宣传的诸多核心 AI 功能上市初期处于不可用或半残状态。',
        verdict: 'hidden_flaw',
        evidenceCount: 115,
        citations: [
          {
            title: '冲着 Apple Intelligence 买的国行 16 Pro，现在是什么心情？',
            author: '果粉老林',
            authorBadgeText: 'Apple 生态作者',
            authorityLevel: '3',
            voteUpCount: 4510,
            url: 'https://www.zhihu.com/',
            excerpt: '如果为了 AI 买 16 Pro，至少短期内会非常失望；把它当成一台纯硬件小改款会心理平衡很多。',
            topComments: ['热评：买手机看现在已落地的体验，千万别为“即将推出”的期货买单！'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        '128GB 基础版存储捉襟见肘，且视频专业格式需外接硬盘，加钱上 256GB 性价比才合理。',
        '充电峰值速度依然落后国产旗舰一大截（约 30W 级别，充满需约 80+ 分钟）。',
        '电梯、地库及高铁切换基站场景下，信号断流恢复速度依旧偶发卡顿。',
      ],
      marketingHypes: [
        '“专为 Apple Intelligence 打造”：国行版上线节奏大幅滞后，宣传期属典型“期货卖点”。',
        '“专业相机控制按钮”：人体工学位置欠佳，实际使用率远低于预期。',
      ],
      suitableFor: [
        '短视频/Vlog 创作者，高度依赖稳定防抖与统一色彩的 4K 视频输出',
        'iPhone 13 及更早机型老用户，或重度 Mac / AirPods / Apple Watch 生态绑定用户',
      ],
      notSuitableFor: [
        '手持 iPhone 15 Pro 想要追求“跨代 AI 体验跃迁”的用户',
        '对极速快充、红外遥控、长焦望远及双开/通话录音有刚需的安卓习惯用户',
      ],
    },
    alternatives: [
      { name: 'iPhone 15 Pro（二手/清仓高性价比版）', reason: '核心屏幕、钛金属手感与基础性能接近，预算能省 1500~2000 元。' },
      { name: 'vivo X200 Pro / 小米 15 Pro', reason: '长焦抓拍、快充续航与本地 AI 实用工具远超国行 iPhone。' },
    ],
    followupPresets: [
      '我现在用 iPhone 13，换 16 Pro 提升感知大吗？',
      '主要拍娃和日常旅游 Vlog，256G 够用吗？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Apple 官方发布：iPhone 16 Pro 搭载 A18 Pro 与相机控制按键',
          url: 'https://www.apple.com.cn/',
          author: 'Apple 官网',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: '6.3 英寸超视网膜 XDR 显示屏，支持 4K 120 fps 杜比视界视频拍摄。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '冲着 Apple Intelligence 买的国行 16 Pro，现在是什么心情？',
          url: 'https://www.zhihu.com/',
          author: '果粉老林',
          authorBadgeText: 'Apple 生态作者',
          authorityLevel: '3',
          voteUpCount: 4510,
          commentCount: 410,
          excerpt: '千万别为尚未落地的“即将推出”功能提前买单。',
          topComments: ['等 17 系列成熟了再看国行 AI 吧。'],
        },
        {
          title: 'iPhone 16 Pro 使用一个月后，那个拍照键我一次都没用过',
          url: 'https://www.zhihu.com/',
          author: '摄影师阿哲',
          authorBadgeText: '数码摄影优秀答主',
          authorityLevel: '3',
          voteUpCount: 3820,
          commentCount: 289,
          excerpt: '按压偏硬易手抖，最后只用来快速唤醒相机。',
          topComments: ['贴壳之后那个凹槽更是积灰神器。'],
        },
      ],
    },
  },

  '石头 G20S 扫地机器人': {
    query: '石头 G20S 扫地机器人',
    category: '消费决策 · 智能家居',
    isComparison: false,
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 83,
      hypeGapIndex: 30,
      verdictBadge: '避障算法与防缠绕进步明显，但基站自清洁死角与耗材支出需留意',
      summary:
        '综合官方宣传与知乎数百位养宠及长发家庭真实测评：双螺旋胶刷防缠绕与机械臂贴边清扫确实解决了多年痛点；但“全自动免维护”并不完全成立，污水箱发臭、清洗盘边角积垢与高频专用耗材成本依然存在。',
    },
    radarScores: [
      { dimension: '避障与建图', officialScore: 95, zhihuScore: 90 },
      { dimension: '防毛发缠绕', officialScore: 96, zhihuScore: 89 },
      { dimension: '边角覆盖率', officialScore: 94, zhihuScore: 86 },
      { dimension: '基站免维护', officialScore: 92, zhihuScore: 67 },
      { dimension: '越障与噪控', officialScore: 90, zhihuScore: 78 },
    ],
    reconciliationMatrix: [
      {
        dimension: '毛发零缠绕与清扫力',
        officialClaim: '0 缠绕双悬臂主刷，万帕超大吸力一次吸净。',
        zhihuReality: '长头发与宠物掉毛确实几乎不缠主刷，但万向轮和边刷轴心每隔两周仍需手动挑一次头发。',
        verdict: 'verified',
        evidenceCount: 36,
        citations: [
          {
            title: '家里两只金毛+长发女生，扫地机使用半年真实拆机图',
            author: '家居测评阿凯',
            authorBadgeText: '家电领域优秀答主',
            authorityLevel: '3',
            voteUpCount: 1580,
            url: 'https://www.zhihu.com/',
            excerpt: '主刷确实省心了 90%，但千万别信“一年不用管”，万向轮缝隙还是得偶尔抠一抠。',
            topComments: ['热评：能把主刷解决已经感动哭了，以前每周剪头发剪到崩溃。'],
          },
        ],
      },
      {
        dimension: '“彻底解放双手”基站自清洁',
        officialClaim: '热水洗拖布 + 热风烘干 + 自动集尘，全链路免人工干预。',
        zhihuReality: '如果是水箱版而非上下水版，倒污水箱的酸臭味非常劝退；基站底盘边缘每 1-2 个月仍需拿刷子冲刷一次泥垢。',
        verdict: 'exaggerated',
        evidenceCount: 52,
        citations: [
          {
            title: '买扫地机器人不装上下水，后悔率有多高？',
            author: '装修踩坑日记',
            authorBadgeText: '家居生活答主',
            authorityLevel: '2',
            voteUpCount: 2290,
            url: 'https://www.zhihu.com/',
            excerpt: '能装上下水一定要装上下水！手动倒污水箱是整个自动化流程里最恶心的一步。',
            topComments: ['热评：加银离子模块或除臭片会好很多，不过还是上下水最爽。'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        '水箱版污水箱若超过 3 天未倒极易滋生异味；强烈建议优先预留自动上下水点位。',
        '原厂集尘袋、拖布及专用清洁液属于持续消耗品，年均耗材花费约 300~500 元。',
        '对地面散落的细小白色数据线、鞋带或透明塑料袋仍有极小概率误吞卡死。',
      ],
      marketingHypes: [
        '“365 天彻底免维护”：实为“主体清扫自动化”，基站过滤网和传感器仍需月度简单擦拭。',
        '“100% 替代人工拖地”：对风干多日的厨房重油污渍与老茶渍仍需先用人工湿擦一遍。',
      ],
      suitableFor: [
        '养宠家庭、长发家庭以及地面杂物较少且能安装上下水的现代住宅',
      ],
      notSuitableFor: [
        '门槛高差超过 2.5cm 且未铺斜坡垫、地面堆满电线与玩具的老旧户型',
      ],
    },
    alternatives: [
      { name: '科沃斯 / 追觅同档上下水旗舰', reason: '可对比近期大促实际成交价与当地售后上门安装时效。' },
      { name: '旗舰洗地机（如添可/追觅）', reason: '若地面面积小但厨房/餐厅重油污多，洗地机性价比和清洁上限更高。' },
    ],
    followupPresets: [
      '装修没留上下水位置，水箱版还值得买吗？',
      '家里有两只布偶猫，最容易出问题的地方在哪？',
    ],
    rawSources: {
      globalSources: [
        {
          title: '石头科技 G20S 产品介绍：机械臂动态贴边与热水洗烘',
          url: 'https://www.roborock.com/',
          author: '石头科技官网',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: '支持 60°C 热水洗拖布、双机械臂贴边清扫与动态避障算法。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '买扫地机器人不装上下水，后悔率有多高？',
          url: 'https://www.zhihu.com/',
          author: '装修踩坑日记',
          authorBadgeText: '家居生活答主',
          authorityLevel: '2',
          voteUpCount: 2290,
          commentCount: 340,
          excerpt: '能装上下水一定要装，手动倒污水箱极其劝退。',
          topComments: ['改个阳台洗衣机三通其实半小时就搞定了。'],
        },
      ],
    },
  },

  'Milvus vs Qdrant': {
    query: 'Milvus vs Qdrant',
    category: '技术选型 · AI 基础设施',
    isComparison: true,
    entityA: 'Milvus',
    entityB: 'Qdrant',
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 86,
      hypeGapIndex: 28,
      verdictBadge: 'Qdrant 胜在轻量敏捷与复杂过滤，Milvus 强在十亿级分布式架构',
      summary:
        '比对双方官方 Benchmark 与知乎一线 AI 基建工程师生产复盘：二者均属第一梯队向量库，但官方宣传普遍淡化“运维心智成本”。千万级以内中小团队盲目上 Milvus 分布式极易被 etcd/MinIO/MQ 拖垮；而超大规模多租户场景下，Qdrant 单机内存开销也需精打细算。',
    },
    radarScores: [
      { dimension: '单机敏捷部署', officialScore: 90, zhihuScore: 92 },
      { dimension: '元数据过滤性能', officialScore: 95, zhihuScore: 88 },
      { dimension: '十亿级扩展性', officialScore: 96, zhihuScore: 90 },
      { dimension: '运维轻量度', officialScore: 88, zhihuScore: 54 },
      { dimension: '内存成本控制', officialScore: 88, zhihuScore: 71 },
      { dimension: '中文社区沉淀', officialScore: 90, zhihuScore: 86 },
    ],
    reconciliationMatrix: [
      {
        dimension: '部署复杂度与生产运维成本',
        officialClaim: '双方均宣传“分钟级 Docker / K8s 部署，开箱即用”。',
        zhihuReality: 'Qdrant 单二进制/单容器即可扛千万级生产；Milvus 分布式版强依赖 etcd + MinIO + Pulsar/Kafka，无专职中间件运维的小团队排障成本极高（轻量场景推荐用 Milvus Standalone/Lite）。',
        verdict: 'exaggerated',
        evidenceCount: 53,
        citations: [
          {
            title: '千万级向量 RAG 踩坑实录：为什么我们从 Milvus 分布式迁回了 Qdrant',
            author: '后端架构师Kael',
            authorBadgeText: '后端架构认证答主',
            authorityLevel: '4',
            voteUpCount: 1680,
            url: 'https://www.zhihu.com/',
            excerpt: '没有专职 K8s 运维，千万别一上来就部署 Milvus Cluster，组件链路太长了。',
            topComments: ['热评：真实！光排查 etcd 磁盘 IO 抖动和 MinIO 权限就掉了一半头发。'],
          },
        ],
      },
      {
        dimension: 'Payload 元数据过滤效率',
        officialClaim: '均宣称支持高效标量 + 向量混合检索（Filtered Search）。',
        zhihuReality: 'Qdrant 基于 Rust 与 HNSW 联合索引，在高过滤比例（如带多部门 ACL 权限校验）下 P99 延迟非常稳；Milvus 2.4+ 优化了标量索引，但复杂嵌套 JSON 过滤仍需注意索引配置。',
        verdict: 'verified',
        evidenceCount: 38,
        citations: [
          {
            title: '生产级 RAG 向量库选型横评：过滤查询 P99 延迟实测',
            author: '检索算法小李',
            authorBadgeText: '搜索推荐算法工程师',
            authorityLevel: '3',
            voteUpCount: 940,
            url: 'https://www.zhihu.com/',
            excerpt: '带细粒度权限过滤的企业知识库场景，Qdrant 的 Payload Index 确实顺手。',
            topComments: ['热评：而且 Qdrant 的内置 Sparse + Dense 混合检索 API 设计很干净。'],
          },
        ],
      },
      {
        dimension: '超大规模与存算分离',
        officialClaim: '支持百亿级向量检索与云原生弹性扩缩容。',
        zhihuReality: '一旦数据迈过 1 亿条高维向量或需要数万个租户隔离，Milvus 的存算分离与 DiskANN 磁盘索引能省下大量内存账单。',
        verdict: 'verified',
        evidenceCount: 29,
        citations: [
          {
            title: '十亿级以图搜图架构演进：Milvus 2.4 压测报告',
            author: '大厂搜索基建团队',
            authorBadgeText: '技术团队官方号',
            authorityLevel: '4',
            voteUpCount: 2150,
            url: 'https://www.zhihu.com/',
            excerpt: '数据上亿后纯内存 HNSW 机器成本肉痛，Milvus 磁盘索引与对象存储分层优势就出来了。',
            topComments: ['热评：不过 Qdrant 现在也有 Scalar/Binary Quantization + mmap，亿级以内也能压得很省。'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        'Milvus Cluster 组件链路过长（etcd/MinIO/MQ），低配云盘磁盘 IOPS 不足极易触发节点异常。',
        'Qdrant 默认全内存 HNSW 极吃 RAM，千万级 1536 维向量若不开启量化与 mmap 内存账单会爆表。',
        '两家都容易被忽略的坑：更换 Embedding 模型后的全量重索引双写迁移机制。',
      ],
      marketingHypes: [
        '“零调参亿级毫秒响应”：不调优 Quantization / ef / M 参数，亿级规模必然出现延迟毛刺。',
        '“可直接取代传统数据库”：向量库只应承担召回层，强事务与复杂 JOIN 仍需 Postgres/MySQL。',
      ],
      suitableFor: [
        'Qdrant：初创团队、中小规模 RAG（5000万向量以内）、重度依赖 ACL 元数据过滤的项目',
        'Milvus：中大型企业、亿级以上多模态检索、具备 K8s 运维团队或选用 Zilliz 托管云',
      ],
      notSuitableFor: [
        '数据量小于 100 万条且已有 PostgreSQL 的小项目（直接装 pgvector 零额外运维成本）',
      ],
    },
    alternatives: [
      { name: 'PostgreSQL + pgvector', reason: '百万级以下向量与业务关系数据同库 ACID 事务，极简运维。' },
      { name: 'Elasticsearch 8.x', reason: '若强依赖 BM25 关键词精准召回 + 向量混合检索，ES 仍是老牌稳健之选。' },
    ],
    followupPresets: [
      '我们团队只有 2 个后端，文档 500 万段，选 Milvus 还是 Qdrant？',
      '企业多租户权限过滤场景哪个更省心？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Milvus vs Qdrant Official VectorDBBench Benchmarks',
          url: 'https://milvus.io/',
          author: '官方技术文档',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: '双方在各自调优条件下均可实现高 QPS 与亚 20ms 召回延迟。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '千万级向量 RAG 踩坑实录：为什么我们从 Milvus 分布式迁回了 Qdrant',
          url: 'https://www.zhihu.com/',
          author: '后端架构师Kael',
          authorBadgeText: '后端架构认证答主',
          authorityLevel: '4',
          voteUpCount: 1680,
          commentCount: 145,
          excerpt: '没有专职运维，千万别直接上分布式多组件架构。',
          topComments: ['单机 Qdrant 跑 800 万条 1024 维加量化稳如老狗。'],
        },
        {
          title: '十亿级以图搜图架构演进：Milvus 2.4 压测报告',
          url: 'https://www.zhihu.com/',
          author: '大厂搜索基建团队',
          authorBadgeText: '技术团队官方号',
          authorityLevel: '4',
          voteUpCount: 2150,
          commentCount: 98,
          excerpt: '超大规模存算分离场景下 Milvus 的资源利用率更有优势。',
          topComments: ['Zilliz Cloud 托管版可以规避大部分运维痛点。'],
        },
      ],
    },
  },

  'Cursor vs Windsurf': {
    query: 'Cursor vs Windsurf',
    category: '技术选型 · AI 开发工具',
    isComparison: true,
    entityA: 'Cursor',
    entityB: 'Windsurf',
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 88,
      hypeGapIndex: 31,
      verdictBadge: 'Cursor 编码心流与补全上限最高，Windsurf 胜在性价比与自动上下文',
      summary:
        '综合官方更新日志与知乎数千名全职程序员订阅实测：Cursor 凭借极其丝滑的 Tab 预测与 Composer 控制稳居主力；Windsurf 的 Cascade 在“不手动 @ 文件”时的库级探索表现惊艳，但两家的“无限使用”宣传背后都藏着高速额度墙。',
    },
    radarScores: [
      { dimension: 'Tab 代码补全', officialScore: 95, zhihuScore: 94 },
      { dimension: '多文件重构', officialScore: 94, zhihuScore: 86 },
      { dimension: '长上下文准确', officialScore: 92, zhihuScore: 78 },
      { dimension: '额度计费透明', officialScore: 88, zhihuScore: 67 },
      { dimension: '企业隐私合规', officialScore: 90, zhihuScore: 72 },
      { dimension: 'VS Code 兼容', officialScore: 95, zhihuScore: 93 },
    ],
    reconciliationMatrix: [
      {
        dimension: '智能补全与开发心流',
        officialClaim: 'AI 原生编辑器，毫秒级预测下一次光标跳转与编辑。',
        zhihuReality: 'Cursor Tab（原 Copilot++）的多行跳跃修改至今是行业标杆；Windsurf 补全略逊半筹但也在快速缩小差距。',
        verdict: 'verified',
        evidenceCount: 84,
        citations: [
          {
            title: '付费订阅 Cursor 和 Windsurf 三个月后，一个老前端的真实切换报告',
            author: '全栈阿Ken',
            authorBadgeText: '前端架构优秀答主',
            authorityLevel: '3',
            voteUpCount: 1560,
            url: 'https://www.zhihu.com/',
            excerpt: '写日常 CRUD 和表单联动时的“心流体验”，Cursor 依然稳得一批。',
            topComments: ['热评：Cursor 最爽的其实不是对话写代码，而是那个预测下一步光标位置的 Tab！'],
          },
        ],
      },
      {
        dimension: '计费额度与“隐形限流”',
        officialClaim: 'Pro 会员畅享旗舰大模型，无限慢速请求兜底。',
        zhihuReality: '重度用 Claude 旗舰模型重构时，Cursor 500 次快速额度几天就耗尽，慢速队列高峰期卡顿明显；Windsurf 的 Flow Action Credits 消耗也极快。',
        verdict: 'exaggerated',
        evidenceCount: 73,
        citations: [
          {
            title: '别被“无限使用”骗了：AI IDE 订阅账单与额度陷阱拆解',
            author: '独立开发者Lukas',
            authorBadgeText: '独立开发者',
            authorityLevel: '3',
            voteUpCount: 2210,
            url: 'https://www.zhihu.com/',
            excerpt: '高频开发者一个月 $20 根本不够烧，算上按量计费实际月支出常见 $40+。',
            topComments: ['热评：最好配合本地规则文件减少无效上下文，能省一半额度。'],
          },
        ],
      },
      {
        dimension: '大型遗留代码库改错率',
        officialClaim: '全仓库语义索引，精准跨文件自动化修改。',
        zhihuReality: '超过 10 万行的老旧业务仓库若不约束上下文边界，Agent 极易“改 A 坏 B”甚至误删关键边界校验。',
        verdict: 'hidden_flaw',
        evidenceCount: 59,
        citations: [
          {
            title: '用 AI IDE 重构公司 8 年老项目的惨痛教训',
            author: 'Java老兵张伟',
            authorBadgeText: '后端高权威答主',
            authorityLevel: '4',
            voteUpCount: 3180,
            url: 'https://www.zhihu.com/',
            excerpt: '绝对不能对 Agent 盲目点击 Accept All，必须结合 Git Diff 与回归单测。',
            topComments: ['热评：写好 .cursorrules / AGENTS.md 规范比换工具本身重要十倍。'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        '弱类型或缺少测试的老项目，盲目依赖 Agent 自动重构极易引入隐蔽的运行时回归 Bug。',
        '代码库向量索引上传云端对部分金融/政企敏感团队仍存在数据出域合规障碍。',
        '快速额度耗尽后的队列等待或按量计费超支，是高频用户最常见投诉。',
      ],
      marketingHypes: [
        '“一句话生成完整生产级项目”：只适用于原型与独立工具，复杂企业系统仍需人工把控架构。',
        '“无限额度使用”：均存在明确的快速额度上限或积分消耗限制。',
      ],
      suitableFor: [
        'Cursor：追求极致 Tab 编程手感、愿意为效率溢价买单的前后端主力工程师',
        'Windsurf：预算相对敏感、希望少手动选文件让 Agent 自动阅读上下文的新手与全栈',
      ],
      notSuitableFor: [
        '物理隔离内网、严禁任何代码出境/上云的涉密研发部门',
      ],
    },
    alternatives: [
      { name: 'VS Code + Cline / Roo Code', reason: '完全开源，自带 API Key 按量透明计费，可自由切换国内看山/DeepSeek 模型或本地 Ollama。' },
      { name: '终端 Coding Agent (Claude Code / Codex CLI)', reason: '适合大型脚本批处理、自动化重构与测试闭环。' },
    ],
    followupPresets: [
      '我是刚起步的独立开发者，每月预算不超过 150 元怎么选？',
      '公司 20 万行老 Java/TS 混合仓库用哪个不容易改崩？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Cursor & Windsurf Official Pricing and Feature Docs',
          url: 'https://www.cursor.com/',
          author: '官方产品文档',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: 'Cursor Pro $20/月含 500 次快速高级模型请求；Windsurf 提供 Cascade 上下文引擎。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '用 AI IDE 重构公司 8 年老项目的惨痛教训',
          url: 'https://www.zhihu.com/',
          author: 'Java老兵张伟',
          authorBadgeText: '后端高权威答主',
          authorityLevel: '4',
          voteUpCount: 3180,
          commentCount: 245,
          excerpt: '千万别盲目 Accept All，老项目必须小步提交 + 自动化单测兜底。',
          topComments: ['深有同感，上次它把我老接口的幂等锁直接给优化掉了……'],
        },
        {
          title: 'AI 编程神器 Cursor 零门槛颠覆开发，彻底解决复杂架构问题闭眼入',
          url: 'https://www.zhihu.com/',
          author: '工具推荐日报',
          authorBadgeText: '',
          authorityLevel: '1',
          voteUpCount: 480,
          commentCount: 2,
          excerpt: '无限额度畅享顶级模型，零学习成本一键重构全站代码。',
          topComments: ['别信标题党！500次快速额度几天就用完，老仓库一不留神就改报错，真要交学费踩坑。'],
        },
        {
          title: '别被“无限使用”骗了：AI IDE 订阅账单与额度陷阱拆解',
          url: 'https://www.zhihu.com/',
          author: '独立开发者Lukas',
          authorBadgeText: '独立开发者',
          authorityLevel: '3',
          voteUpCount: 2210,
          commentCount: 168,
          excerpt: '重度开发一个月 $20 很容易打满。',
          topComments: ['用国产大模型 API 配开源插件性价比真香。'],
        },
      ],
    },
  },

  'Next.js vs Remix': {
    query: 'Next.js vs Remix',
    category: '技术选型 · Web 全栈框架',
    isComparison: true,
    entityA: 'Next.js',
    entityB: 'Remix',
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 84,
      hypeGapIndex: 33,
      verdictBadge: 'Next.js 生态与招聘统治力强，Remix (React Router v7) 心智更纯粹',
      summary:
        '比对双方官方文档与知乎全栈开发者深度复盘：Next.js App Router 与 RSC 功能最全，但缓存黑盒与 Vercel 强绑定常被吐槽；Remix 回归标准 Web Fetch/Form 语义，上手简单稳定，不过国内生态组件兼容性稍逊一筹。',
    },
    radarScores: [
      { dimension: '生态与社区', officialScore: 98, zhihuScore: 94 },
      { dimension: '心智复杂度控制', officialScore: 88, zhihuScore: 59 },
      { dimension: '私有化部署友好', officialScore: 90, zhihuScore: 68 },
      { dimension: '表单与全栈流', officialScore: 94, zhihuScore: 90 },
      { dimension: '版本升级稳定性', officialScore: 86, zhihuScore: 65 },
    ],
    reconciliationMatrix: [
      {
        dimension: 'App Router / RSC 缓存心智负担',
        officialClaim: '默认极速静态与流式渲染，自动优化数据请求去重。',
        zhihuReality: 'Next.js 13/14 的多层隐式缓存机制让大量老前端踩过“数据不刷新/线上缓存串台”的坑（15 才改成默认不缓存）。',
        verdict: 'exaggerated',
        evidenceCount: 64,
        citations: [
          {
            title: '把公司项目从 Next.js App Router 迁移后的真实感想',
            author: '前端架构师Roy',
            authorBadgeText: 'Web 前端优秀答主',
            authorityLevel: '3',
            voteUpCount: 1490,
            url: 'https://www.zhihu.com/',
            excerpt: '如果你不需要复杂的流式服务端组件，Next.js 的各种 Magic 缓存配置会让你怀疑人生。',
            topComments: ['热评：15 版本终于老实把 fetch 默认缓存改回 no-store 了。'],
          },
        ],
      },
      {
        dimension: '自托管私有化与边缘计算兼容',
        officialClaim: '支持 Docker Standalone 独立容器部署。',
        zhihuReality: 'Remix 本质就是一个极轻量的标准 HTTP Handler，丢进任何 Node/Bun/Cloudflare 都丝滑；Next.js 离开 Vercel 后部分图像优化、ISR 与中间件边缘行为需要 OpenNext 等额外折腾。',
        verdict: 'disputed',
        evidenceCount: 37,
        citations: [
          {
            title: '国内云主机自建 Next.js 还是 Remix / React Router v7？',
            author: '全栈老刘',
            authorBadgeText: '全栈开发答主',
            authorityLevel: '3',
            voteUpCount: 890,
            url: 'https://www.zhihu.com/',
            excerpt: '纯自建服务器多副本部署时，Next.js 共享缓存得自己配 Redis handler，Remix 基本零负担。',
            topComments: ['热评：纯后台管理系统其实直接 Vite + Express 就够了，根本用不上 SSR 框架。'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        'Next.js 大版本升级跨度大，Pages Router 与 App Router 生态割裂曾折磨大批团队。',
        'Remix（现已与 React Router v7 合并）在中文互联网第三方 UI 集成教程数量少于 Next.js。',
        '很多内部管理系统根本不需要 SEO，强上 SSR 全栈框架反而增加了白屏水合报错风险。',
      ],
      marketingHypes: [
        '“零配置全栈最佳体验”：默认绑定特定云平台（Vercel）时体验最好，自建多机集群需额外踩坑。',
      ],
      suitableFor: [
        'Next.js：重视 SEO、官网/内容站、需要丰富现成 SaaS 模板与易招聘团队',
        'Remix：偏爱标准 HTTP/Web API 语义、自建 Docker 服务器、表单交互重的全栈应用',
      ],
      notSuitableFor: [
        '无需 SEO 的纯内网 B 端后台（Vite + React SPA + 轻量 API 更爽快）',
      ],
    },
    alternatives: [
      { name: 'Vite + React SPA + Node/Go API', reason: '前后端清晰解耦，调试极快，零 SSR 水合报错风险。' },
      { name: 'Astro', reason: '若是纯文档、博客、营销落地页，Astro 的零 JS 岛屿架构性能和省心度吊打重型框架。' },
    ],
    followupPresets: [
      '做一个带登录和 AI 接口的 SaaS 仪表盘，选 Vite SPA 还是 Next.js？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Next.js 15 & React Router v7 (Remix) Release Notes',
          url: 'https://nextjs.org/',
          author: '官方文档',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: 'Next.js 聚焦 RSC 与全栈能力，Remix 并入 React Router v7 强化标准 Web 路由模型。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '把公司项目从 Next.js App Router 迁移后的真实感想',
          url: 'https://www.zhihu.com/',
          author: '前端架构师Roy',
          authorBadgeText: 'Web 前端优秀答主',
          authorityLevel: '3',
          voteUpCount: 1490,
          commentCount: 130,
          excerpt: '缓存机制一度过度黑盒，需要严格理解服务端/客户端边界。',
          topComments: ['纯内部系统直接 Vite 真香。'],
        },
      ],
    },
  },

  'Rust vs Go': {
    query: 'Rust vs Go',
    category: '技术选型 · 后端语言',
    isComparison: true,
    entityA: 'Rust',
    entityB: 'Go',
    mode: 'demo',
    generatedAt: '2026-11-30T00:15:00+08:00',
    overview: {
      verdictScore: 87,
      hypeGapIndex: 36,
      verdictBadge: 'Go 赢在团队交付速度与招聘，Rust 胜在极致性能上限与内存安全',
      summary:
        '比对社区技术布道文章与知乎一线技术总监/架构师实战复盘：Rust 并非“所有业务的最佳替代”，其陡峭的生命周期曲线与编译耗时在常规 CRUD 业务里往往得不偿失；Go 虽然语法简陋且有 GC，但在 90% 云原生微服务中依然是综合 ROI 最高的选择。',
    },
    radarScores: [
      { dimension: '开发交付效率', officialScore: 88, zhihuScore: 93 },
      { dimension: '极致延迟与内存', officialScore: 98, zhihuScore: 96 },
      { dimension: '团队新人上手', officialScore: 82, zhihuScore: 46 },
      { dimension: '编译与 CI 速度', officialScore: 85, zhihuScore: 52 },
      { dimension: '云原生生态', officialScore: 96, zhihuScore: 95 },
    ],
    reconciliationMatrix: [
      {
        dimension: '学习曲线与团队协作成本',
        officialClaim: 'Rust 拥有友好的编译器提示，掌握所有权后开发同样高效。',
        zhihuReality: '知乎海量团队血泪教训：异步 Rust（Tokio + Pin + 生命周期）遇到复杂业务回调时极其劝退新人，招聘合格 Rust 工程师的薪资与周期远高于 Go。',
        verdict: 'exaggerated',
        evidenceCount: 112,
        citations: [
          {
            title: '为什么国内很多创业公司用 Rust 写业务后端最后又换回了 Go？',
            author: '系统架构师陈博士',
            authorBadgeText: '系统编程高权威答主',
            authorityLevel: '4',
            voteUpCount: 4120,
            url: 'https://www.zhihu.com/',
            excerpt: '90% 的互联网业务瓶颈根本不在 CPU 和 GC，而在数据库和需求迭代速度。',
            topComments: ['热评：写基建/网关/数据库/CLI 用 Rust 是神；写电商订单 CRUD 用 Rust 是折磨团队。'],
          },
        ],
      },
      {
        dimension: '零 GC 与极端高并发稳定性',
        officialClaim: '无 GC 抖动，内存占用仅为常规语言的几分之一。',
        zhihuReality: '实测在网关代理、数据库内核、音视频引擎、WASM 沙箱等高吞吐基础设施中，Rust 的 P999 尾延迟与内存稳定性确实吊打带 GC 语言。',
        verdict: 'verified',
        evidenceCount: 78,
        citations: [
          {
            title: '把核心网关从 Go 重写为 Rust 后，服务器账单降了 60%',
            author: '基础设施工程师老吴',
            authorBadgeText: '云计算认证答主',
            authorityLevel: '3',
            voteUpCount: 2890,
            url: 'https://www.zhihu.com/',
            excerpt: '流量网关和存储引擎这种底层核心组件，Rust 带来的确定性收益非常实打实。',
            topComments: ['热评：好钢用在刀刃上，控制面用 Go，数据面用 Rust 是黄金组合。'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        'Rust 全量依赖编译耗时极长，大型 Monorepo 若未做 sccache 缓存非常影响日常开发节奏。',
        'Go 的 `if err != nil` 样板代码繁琐，且泛型生态和跨语言 FFI（CGO）性能开销较明显。',
      ],
      marketingHypes: [
        '“Rewrite Everything in Rust”：盲目用 Rust 重写成熟稳定、无性能瓶颈的业务服务往往带来极高研发成本。',
      ],
      suitableFor: [
        'Go：Web 微服务、API 网关业务层、K8s 云原生工具、讲究快速上线的中小团队',
        'Rust：数据库/向量引擎、高频代理、浏览器内核、AI 推理运行时、桌面客户端/CLI',
      ],
      notSuitableFor: [
        '只有两周冲刺期却想全员零基础用 Rust 写业务原型（极易卡死在生命周期与异步 Trait 上）',
      ],
    },
    alternatives: [
      { name: '控制面 Go + 高性能内核 Rust/C++', reason: '大厂最稳妥的分层混合架构，兼具交付效率与极限性能。' },
    ],
    followupPresets: [
      '写一个高并发 API 代理网关，选 Go 还是 Rust？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Rust & Go Official Language Surveys',
          url: 'https://www.rust-lang.org/',
          author: '官方技术调查',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: 'Rust 连续多年位居最受喜爱语言榜首，Go 在云原生后端普及率持续领先。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '为什么国内很多创业公司用 Rust 写业务后端最后又换回了 Go？',
          url: 'https://www.zhihu.com/',
          author: '系统架构师陈博士',
          authorBadgeText: '系统编程高权威答主',
          authorityLevel: '4',
          voteUpCount: 4120,
          commentCount: 512,
          excerpt: '业务瓶颈大多在 IO 和数据库，不在语言那点 GC 开销。',
          topComments: ['控制面 Go，数据面 Rust 才是王道。'],
        },
      ],
    },
  },

  '港版 vs 国行数码（湾区购机）': {
    query: '港版 vs 国行数码（湾区购机）',
    category: '湾区专场 · 跨境消费决策',
    isComparison: true,
    entityA: '港版数码',
    entityB: '国行数码',
    mode: 'demo',
    generatedAt: '2026-11-30T00:20:00+08:00',
    overview: {
      verdictScore: 82,
      hypeGapIndex: 37,
      verdictBadge: '汇率+免税看似便宜 800~1500 元，但国补叠加后价差收窄且售后有隐性门槛',
      summary:
        '整合香港百老汇/丰泽报价与知乎湾区通勤族、深圳华强北/苹果直营店售后实测：国行叠加国补/百亿补贴后往往比港版更便宜；港版核心价值在无阉割海外 AI/频段支持，但部分 Mac/iPad 跨区保修需保留原始机打小票及过关入境记录。',
    },
    radarScores: [
      { dimension: '到手价格优势', officialScore: 92, zhihuScore: 72 },
      { dimension: 'AI/网络完整度', officialScore: 95, zhihuScore: 93 },
      { dimension: '境内售后便利', officialScore: 90, zhihuScore: 68 },
      { dimension: '二手残值流通', officialScore: 88, zhihuScore: 76 },
      { dimension: '充电与生态兼容', officialScore: 90, zhihuScore: 81 },
    ],
    reconciliationMatrix: [
      {
        dimension: '实际到手价差 vs 国补',
        officialClaim: '代购与香港门店常宣传“免税直降立省千元以上”。',
        zhihuReality: '知乎湾区答主对账指出：加上国行电商平台百亿补贴或 15%~20% 数码国补后，国行热门机型实际甚至比港版官方价更低 300~600 元。',
        verdict: 'exaggerated',
        evidenceCount: 61,
        citations: [
          {
            title: '2026 深圳去香港买 iPhone / MacBook 还划算吗？算完这笔账再过关',
            author: '深港通勤阿Ray',
            authorBadgeText: '大湾区生活优质答主',
            authorityLevel: '3',
            voteUpCount: 2450,
            url: 'https://www.zhihu.com/',
            excerpt: '别只拿香港标价对比国内官网原价！算上国内平台补贴和交通时间，纯粹为了省钱已不划算。',
            topComments: ['热评：除非是买带完整海外 AI 或特定港版双实体卡配置，不然直接国内国补真香。'],
          },
        ],
      },
      {
        dimension: 'AppleCare+ 与跨区保修门槛',
        officialClaim: '苹果/大厂均宣称“全球联保”或大中华区通用服务。',
        zhihuReality: 'iPhone 港版在内地直营店维修常要求提供香港官方发票、港澳通行证出入境记录甚至无法更换特定制式主板；三脚插头在内地插排也更占空间。',
        verdict: 'hidden_flaw',
        evidenceCount: 44,
        citations: [
          {
            title: '港版 iPhone 在深圳益田假日广场直营店售后的真实踩坑记录',
            author: '数码维权小陈',
            authorBadgeText: '数码领域答主',
            authorityLevel: '3',
            voteUpCount: 1790,
            url: 'https://www.zhihu.com/',
            excerpt: '千万保留好机打小票和过关记录照片！第三方黄牛代购的港版一旦遇到主板换新可能被拒保。',
            topComments: ['热评：买港版一定要自己亲自去 Apple Store 买，发票写自己名字！'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        '部分港版手机在内地官方直营店维修需核验原始购买小票与本人出入境凭证，代购无票机易被拒保。',
        '叠加国行政府消费券或电商百亿补贴后，港版的价格倒挂优势正在快速消失。',
        '港版英式三脚大插头在国内日常携带与多口插排兼容性较差，需另购转接头或国标充电头。',
      ],
      marketingHypes: [
        '“过关人肉带回立省两千”：通常拿港版汇率折算对比国内发售价，忽略了国内常规补贴与交通时间成本。',
        '“无条件全国联保”：不同品牌（尤其非直营渠道手机/笔记本）对跨境版本的物料备件调拨周期差异极大。',
      ],
      suitableFor: [
        '深港双城通勤工作、刚需使用海外 AI 功能/外区 eSIM 或原生谷歌服务的湾区开发者与留学生',
      ],
      notSuitableFor: [
        '纯图便宜找不知名黄牛买“无票港版水货”、且本地没有官方直营店的非湾区消费者',
      ],
    },
    alternatives: [
      { name: '国行官方平台 + 地区国补', reason: '售后无忧、标配国标插头，叠加补贴后性价比反超多数常规渠道。' },
      { name: '澳门版 / 香港直营店自提', reason: '若确需海外软件特性，务必本人直营店购买并保留实名电子发票。' },
    ],
    followupPresets: [
      '我在深圳工作，需要完整海外 AI 和谷歌服务，买港版需要注意什么？',
      '买 Mac mini / MacBook 港版和国行国补差多少？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Apple 香港与内地官网价格及保修条款对比',
          url: 'https://www.apple.com/hk/',
          author: '官方价格与条款页',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: '地区版本在无线频段、AI 特性及本地保修凭证核验要求上存在明确差异。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '2026 深圳去香港买 iPhone / MacBook 还划算吗？算完这笔账再过关',
          url: 'https://www.zhihu.com/',
          author: '深港通勤阿Ray',
          authorBadgeText: '大湾区生活优质答主',
          authorityLevel: '3',
          voteUpCount: 2450,
          commentCount: 318,
          excerpt: '算上国补和百亿补贴，纯为省钱买港版已不划算，核心理由只剩系统特性。',
          topComments: ['Mac 教育优惠/国补叠加下来比港版便宜好多！'],
        },
        {
          title: '港版 iPhone 在深圳益田假日广场直营店售后的真实踩坑记录',
          url: 'https://www.zhihu.com/',
          author: '数码维权小陈',
          authorBadgeText: '数码领域答主',
          authorityLevel: '3',
          voteUpCount: 1790,
          commentCount: 162,
          excerpt: '务必保留机打小票与出入境记录，代购无票机器存在拒保风险。',
          topComments: ['亲测深圳直营店要求查香港官网订单邮件和港澳通行证签注。'],
        },
      ],
    },
  },

  'Shopify vs WooCommerce（湾区出海）': {
    query: 'Shopify vs WooCommerce（湾区出海）',
    category: '湾区专场 · 跨境电商与出海架构',
    isComparison: true,
    entityA: 'Shopify',
    entityB: 'WooCommerce',
    mode: 'demo',
    generatedAt: '2026-11-30T00:20:00+08:00',
    overview: {
      verdictScore: 85,
      hypeGapIndex: 42,
      verdictBadge: 'Shopify 上手最快但插件+交易佣金滚雪球，WooCommerce 自由但易死于安全与慢查询',
      summary:
        '汇总双方建站广告口径与知乎广深跨境电商/独立站运营真实复盘：Shopify $29 起步看似便宜，但加上订阅评价/多币种/弹窗插件及非 Shopify Payments 交易抽佣，月均固定支出直奔 $150+；WooCommerce 虽开源免费，但大促高并发与 WordPress 插件漏洞运维极度消耗技术人力。',
    },
    radarScores: [
      { dimension: '冷启动建站速度', officialScore: 96, zhihuScore: 91 },
      { dimension: '隐性插件抽佣', officialScore: 88, zhihuScore: 52 },
      { dimension: '风控封店抗性', officialScore: 90, zhihuScore: 63 },
      { dimension: 'SEO 与定制自由', officialScore: 92, zhihuScore: 84 },
      { dimension: '大促并发稳定性', officialScore: 95, zhihuScore: 82 },
    ],
    reconciliationMatrix: [
      {
        dimension: '宣传月费 $29 vs 真实月度账单',
        officialClaim: 'Shopify 基础版每月仅需 $29，快速开启全球独立站。',
        zhihuReality: '知乎湾区卖家实测：国内主体无法直接开通 Shopify Payments 需接第三方支付，叠加 2% 交易抽佣 + 评论/物流追踪/SEO 等 6~8 个付费 App 后，真实月度软件支出普遍在 $150~$400+。',
        verdict: 'exaggerated',
        evidenceCount: 74,
        citations: [
          {
            title: '深圳跨境电商独立站半年实录：为什么 Shopify 月账单从 $29 涨到了 $380？',
            author: '出海独立站老王',
            authorBadgeText: '跨境电商高权威答主',
            authorityLevel: '4',
            voteUpCount: 2740,
            url: 'https://www.zhihu.com/',
            excerpt: '每个看起来很刚需的小功能都要每月 $9.9~$29，再加上 2% 交易手续费，小利润品类根本扛不住。',
            topComments: ['热评：更别提很多插件卸载了还会留一堆垃圾 JS 拖慢首屏 LCP 速度！'],
          },
        ],
      },
      {
        dimension: '主体风控与突发封店风险',
        officialClaim: '全球领先稳定商业平台，保障商家持续经营。',
        zhihuReality: '中国卖家用 Shopify 若广告素材擦边、物流履约延迟或收款主体一致性存疑，极易触发机器风控“二审甚至直接冻结资金 120 天”。',
        verdict: 'hidden_flaw',
        evidenceCount: 58,
        citations: [
          {
            title: '血泪教训：大促投流刚起量，Shopify 突然封店冻结回款怎么申诉？',
            author: '广州DTC品牌主理人',
            authorBadgeText: '品牌出海从业者',
            authorityLevel: '3',
            voteUpCount: 3120,
            url: 'https://www.zhihu.com/',
            excerpt: '永远不要把所有流量只押注在单个闭源 SaaS 店，海外主体、香港银行账户和资料一致性必须提前合规。',
            topComments: ['热评：WooCommerce 虽然要自己维护服务器，但数据资产和域名完全归自己，不会被一刀切封号。'],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        'Shopify 国内营业执照需走第三方支付通道，额外叠加 0.5%~2% 平台交易佣金与多款刚需插件月费。',
        'Shopify 对跨境合规与品牌授权极为严格，广告/物流异常存在突然封店与资金冻结风险。',
        'WooCommerce 装超过 20 个插件后 MySQL `wp_postmeta` 查询极易卡爆，且存在定期漏洞修复运维压力。',
      ],
      marketingHypes: [
        '“$29/月零成本出海”：只够搭出一个光秃秃的壳子，跑通转化与复购必须叠装付费插件。',
        '“WooCommerce 100% 免费”：高质量主题、订阅制网关与海外 CDN/高性能主机同样产生固定开支。',
      ],
      suitableFor: [
        'Shopify：无专职后端技术、聚焦品牌出海测试爆品、已完成香港/海外公司主体合规的湾区卖家',
        'WooCommerce：有全栈运维能力、做垂直定制品类/灰区防封抗性要求高、追求数据资产完全自主的团队',
      ],
      notSuitableFor: [
        '没有任何前端/Linux 运维经验却为了省 $29 去折腾 WooCommerce 集群的纯运营团队',
      ],
    },
    alternatives: [
      { name: 'Shoplazza (店匠) / Shopyy', reason: '对国内跨境支付通道与中文客服更友好，适合初期跑通从 0 到 1 测品。' },
      { name: 'Next.js Commerce + Stripe / MedusaJS', reason: '面向中大型品牌出海团队的 Headless 无头电商自研架构，性能与灵活性兼具。' },
    ],
    followupPresets: [
      '我们在广州做 3C 配件 DTC 出海，团队 3 个运营无专职研发，怎么选？',
      '用香港公司开 Shopify 能省掉那 2% 的额外抽佣吗？',
    ],
    rawSources: {
      globalSources: [
        {
          title: 'Shopify Pricing & WooCommerce Hosting Cost Comparison',
          url: 'https://www.shopify.com/pricing',
          author: '官方定价文档',
          authorityLevel: '4',
          voteUpCount: 0,
          commentCount: 0,
          excerpt: 'Shopify Basic 起步 $29/月（年付），未采用 Shopify Payments 需收取额外交易费用。',
          topComments: [],
        },
      ],
      zhihuSources: [
        {
          title: '深圳跨境电商独立站半年实录：为什么 Shopify 月账单从 $29 涨到了 $380？',
          url: 'https://www.zhihu.com/',
          author: '出海独立站老王',
          authorBadgeText: '跨境电商高权威答主',
          authorityLevel: '4',
          voteUpCount: 2740,
          commentCount: 215,
          excerpt: '插件订阅费和第三方支付抽佣是独立站前期最容易低估的成本黑洞。',
          topComments: ['香港主体开通 Shopify Payments 能直接省掉这笔额外抽佣。'],
        },
        {
          title: '血泪教训：大促投流刚起量，Shopify 突然封店冻结回款怎么申诉？',
          url: 'https://www.zhihu.com/',
          author: '广州DTC品牌主理人',
          authorBadgeText: '品牌出海从业者',
          authorityLevel: '3',
          voteUpCount: 3120,
          commentCount: 380,
          excerpt: '高客单价跑量期一定要备好主体合规材料与备用站策略。',
          topComments: ['备份好客户邮箱和商品 CSV，防止突发封店失血。'],
        },
      ],
    },
  },
};

const ALIAS_MAP = [
  { keywords: ['su7', '小米汽车', '小米su7'], target: '小米 SU7' },
  { keywords: ['mate x6', 'x6', '华为折叠', '折叠屏'], target: '华为 Mate X6 折叠屏' },
  { keywords: ['港版', '国行', '湾区购机', '香港买'], target: '港版 vs 国行数码（湾区购机）' },
  { keywords: ['shopify', 'woocommerce', '独立站', '跨境电商'], target: 'Shopify vs WooCommerce（湾区出海）' },
  { keywords: ['iphone 16', 'iphone16', '16 pro'], target: 'iPhone 16 Pro' },
  { keywords: ['石头', 'g20s', '扫地机器人'], target: '石头 G20S 扫地机器人' },
  { keywords: ['milvus', 'qdrant', '向量数据库'], target: 'Milvus vs Qdrant' },
  { keywords: ['cursor', 'windsurf', 'ai ide'], target: 'Cursor vs Windsurf' },
  { keywords: ['next.js', 'nextjs', 'remix'], target: 'Next.js vs Remix' },
  { keywords: ['rust', 'golang', 'go语言'], target: 'Rust vs Go' },
];

/**
 * 为每个场景构建交互式隐性总拥有成本（TCO）计算模型
 */
export function buildTcoModelForReport(report) {
  const q = (report?.query || '').toLowerCase();

  if (q.includes('su7')) {
    return {
      title: '3 年真实持有总成本 (TCO) 算账器',
      subtitle: '拉动滑块，算出除“裸车指导价”外知乎车主曝光的保费、配件与补能真实开销',
      unit: '元',
      basePriceLabel: '官网宣传起步价（21.59 万）',
      basePrice: 215900,
      sliders: [
        { key: 'mileage', label: '年均行驶里程 (km)', min: 5000, max: 35000, step: 2500, defaultValue: 15000 },
        { key: 'insurance', label: '首年全险预估 (元)', min: 5500, max: 9500, step: 500, defaultValue: 7500 },
        { key: 'sunMode', label: '夏季高温/暴晒强度 (1-3级)', min: 1, max: 3, step: 1, defaultValue: 2 },
      ],
      itemsTemplate: [
        { name: '3 年商业险总计（按首年高基数+温和递减）', formula: 'insurance * 2.55' },
        { name: '必配隔热遮阳帘 + 改色/隔热膜 + 脚垫', formula: 'sunMode * 1600 + 1800' },
        { name: '3 年电费及运动胎/常规维保折耗', formula: 'mileage * 3 * 0.16 + 3200' },
      ],
    };
  }

  if (q.includes('milvus') || q.includes('qdrant')) {
    return {
      title: '月度向量基础设施隐性 TCO 算账器 (Qdrant 单机 vs Milvus 分布式)',
      subtitle: '“开源软件免费”不等于 0 成本：横向对比云服务器账单 + 专职运维折算工时',
      unit: '元 / 月',
      basePriceLabel: '官方开源许可证费用',
      basePrice: 0,
      compareMode: true,
      sliders: [
        { key: 'vectors', label: '向量数据规模 (百万条 1024维)', min: 1, max: 50, step: 1, defaultValue: 10 },
        { key: 'opsRate', label: '团队专职运维人力日薪 (元)', min: 800, max: 2500, step: 100, defaultValue: 1500 },
      ],
      itemsTemplate: [
        { name: 'Qdrant（单机/量化方案云主机 + 0.5天月维护）', formula: 'vectors * 140 + opsRate * 0.5' },
        { name: 'Milvus 分布式集群（etcd/MinIO/MQ多节点 + 2天运维）', formula: 'vectors * 110 + 1800 + opsRate * 2' },
      ],
    };
  }

  if (q.includes('shopify') || q.includes('woocommerce')) {
    return {
      title: '出海独立站真实月度烧钱算账器',
      subtitle: '穿透“$29/月起步”宣传，计入海外插件订阅费、第三方抽佣与运维成本',
      unit: '元 / 月',
      basePriceLabel: '官网首屏宣传月费 ($29 ≈ ¥210)',
      basePrice: 210,
      sliders: [
        { key: 'gmv', label: '月度流水 GMV (万元人民币)', min: 2, max: 100, step: 2, defaultValue: 20 },
        { key: 'apps', label: '必装付费营销/评价插件数 (个)', min: 2, max: 12, step: 1, defaultValue: 6 },
      ],
      itemsTemplate: [
        { name: 'Shopify 第三方通道 2% 交易抽佣（国内主体常见）', formula: 'gmv * 10000 * 0.02' },
        { name: '转化/物流/SEO 插件月度订阅账单', formula: 'apps * 145' },
        { name: '日常素材测试与客服合规风控预留', formula: '600' },
      ],
    };
  }

  if (q.includes('港版') || q.includes('iphone') || q.includes('mate')) {
    return {
      title: '旗舰设备 2 年真实持有成本 (TCO) 核算',
      subtitle: '计入知乎老用户强推的碎屏险/AppleCare+、配件与过保维修风险准备金',
      unit: '元',
      basePriceLabel: '机身官方标价基准',
      basePrice: q.includes('mate') ? 12999 : 7999,
      sliders: [
        { key: 'care', label: '官方碎屏保/AC+ 投入 (0=裸奔 / 1=必买)', min: 0, max: 1, step: 1, defaultValue: 1 },
        { key: 'years', label: '计划使用年限 (年)', min: 1, max: 4, step: 1, defaultValue: 2 },
      ],
      itemsTemplate: [
        { name: '官方碎屏服务 / AppleCare+ 保费', formula: `care * ${q.includes('mate') ? 1699 : 1399}` },
        { name: '贴膜/保护壳/快充头等配套开销', formula: 'years * 280' },
        { name: '无保状态下潜在单次意外维修风险金 (均值)', formula: `(1 - care) * ${q.includes('mate') ? 2200 : 1200}` },
      ],
    };
  }

  if (q.includes('cursor') || q.includes('windsurf')) {
    return {
      title: 'AI IDE 月度订阅与超额 Fast Request 账单对比',
      subtitle: '官网均宣传“$15-$20/月无限使用”，实测团队高频重构下快请求消耗决定真实花销',
      unit: '元 / 月',
      basePriceLabel: '官方基础宣传起步价 ($15/月)',
      basePrice: 108,
      compareMode: true,
      sliders: [
        { key: 'seats', label: '研发团队席位数 (人)', min: 1, max: 30, step: 1, defaultValue: 5 },
        { key: 'heavyRatio', label: '高频多文件 Agent 重构占比 (%)', min: 10, max: 100, step: 10, defaultValue: 60 },
      ],
      itemsTemplate: [
        { name: 'Windsurf Pro 团队月度账单（基础 $15/人 + Action Credits 增购）', formula: 'seats * 108 + seats * (heavyRatio / 100) * 65' },
        { name: 'Cursor Pro / Business 月度账单（基础 $20~$40/人 + 超额包）', formula: 'seats * 145 + seats * (heavyRatio / 100) * 110' },
      ],
    };
  }

  if (q.includes('石头') || q.includes('g20s')) {
    return {
      title: '高端扫拖机器人 3 年真实持有账单（含耗材与改造）',
      subtitle: '别只看“首发国补到手价”，算上上下水改造与 3 年原厂基站耗材支出',
      unit: '元',
      basePriceLabel: '官方宣传首发参考价',
      basePrice: 5399,
      sliders: [
        { key: 'plumbing', label: '是否安装自动上下水套件 (0=水箱版 / 1=上下水版)', min: 0, max: 1, step: 1, defaultValue: 1 },
        { key: 'area', label: '室内清扫面积 (平米)', min: 60, max: 220, step: 20, defaultValue: 120 },
      ],
      itemsTemplate: [
        { name: '3 年原厂尘袋/清洁液/滚刷/拖布耗材（约每平米年耗 6 元）', formula: 'area * 6 * 3' },
        { name: '自动上下水模块差价 + 隐蔽工程改管辅助件', formula: 'plumbing * 650' },
        { name: '3 年锂电池/机械臂微调或过保维护预备金', formula: '480' },
      ],
    };
  }

  if (q.includes('next.js') || q.includes('remix') || q.includes('rust') || q.includes('go')) {
    const isLang = q.includes('rust') || q.includes('go');
    return {
      title: isLang ? '后端技术栈首年团队研发与云成本对比' : '全栈 Web 框架首年开发效率与托管成本对比',
      subtitle: '对比“跑分最爽”与“工程招人/编译/云厂商账单”的真实团队支出',
      unit: '万元 / 年',
      basePriceLabel: '语言/框架开源授权成本',
      basePrice: 0,
      compareMode: true,
      sliders: [
        { key: 'devs', label: '核心后端/全栈人数 (人)', min: 2, max: 20, step: 1, defaultValue: 5 },
        { key: 'traffic', label: '月度边缘计算/带宽负载系数 (1-5)', min: 1, max: 5, step: 1, defaultValue: 2 },
      ],
      itemsTemplate: isLang
        ? [
            { name: 'Go 团队首年上手摩擦与高并发云主机资源账单（折算万元）', formula: 'devs * 0.8 + traffic * 1.4' },
            { name: 'Rust 团队生命周期招聘溢价 + 编译 CI 机时成本（折算万元）', formula: 'devs * 2.6 + traffic * 0.9' },
          ]
        : [
            { name: 'Remix 标准容器自托管方案年成本（折算万元）', formula: 'devs * 0.6 + traffic * 0.8' },
            { name: 'Next.js（Vercel 商业团队席位 + 超额带宽/Edge 调用成本）', formula: 'devs * 0.9 + traffic * 1.9' },
          ],
    };
  }

  return {
    title: '真实隐性使用成本 (TCO) 评估模型',
    subtitle: '量化除了“官网显性标价”之外的配套耗材、时间成本与维护开支',
    unit: '元 / 周期',
    basePriceLabel: '官方显性入门成本',
    basePrice: 2000,
    sliders: [
      { key: 'intensity', label: '使用强度 / 团队负载等级 (1-5)', min: 1, max: 5, step: 1, defaultValue: 3 },
      { key: 'months', label: '评估周期 (月)', min: 3, max: 24, step: 3, defaultValue: 12 },
    ],
    itemsTemplate: [
      { name: '周边配套/扩容/耗材隐性支出', formula: 'intensity * months * 45' },
      { name: '排错折腾时间与维护机会成本估算', formula: 'intensity * 320' },
    ],
  };
}

/**
 * 网页照妖镜模拟实验室预设页面（让评委在无 Chrome 插件环境下也能当场体验真实网页划线打假）
 */
export const XRAY_DEMO_PAGES = [
  {
    id: 'xiaomi-official',
    siteName: '小米汽车官网 · SU7 宣传页',
    url: 'https://www.xiaomiev.com/su7',
    claims: [
      'C级豪华科技轿车，前后排均享越级宽适乘坐空间',
      '全景天幕双层镀银隔热防晒 99.9%，盛夏出行无需加装物理遮阳帘',
      'CLTC 最高 830km 超长续航，800V 碳化硅平台 15 分钟补能 510km',
      '透明统一售后定价，买得起更养得起',
    ],
  },
  {
    id: 'shopify-pricing',
    siteName: 'Shopify 出海建站定价页（湾区跨境）',
    url: 'https://www.shopify.com/pricing',
    claims: [
      '基础版仅需 $29/月起，零门槛快速开启全球 DTC 品牌独立站',
      '一站式全球收款与营销生态，助你轻松拿下海外大促订单',
    ],
  },
  {
    id: 'milvus-home',
    siteName: 'Milvus / 向量数据库官网',
    url: 'https://milvus.io/',
    claims: [
      '云原生分布式架构，分钟级 Docker / K8s 部署，开箱即用',
      '零配置支撑百亿级向量毫秒级混合检索',
    ],
  },
  {
    id: 'gba-iphone',
    siteName: '香港官网 / 百老汇港版数码页（湾区购机）',
    url: 'https://www.apple.com/hk/iphone-16-pro/',
    claims: [
      '港版定价直接省下 1000+ 人民币，深港一小时生活圈随时购机',
      '支持 Apple Intelligence AI 功能，与国行全网保修一致无忧',
    ],
  },
  {
    id: 'cursor-pricing',
    siteName: 'Cursor AI IDE 定价页',
    url: 'https://www.cursor.com/pricing',
    claims: [
      'Pro 版 $20/月即可畅享无限代码补全与 Agent 自动化重构',
      '大型代码库一键索引，百倍提升资深工程师开发效率',
    ],
  },
];

export function matchFlagshipDemo(rawQuery) {
  const q = rawQuery.trim().toLowerCase();
  const exact = Object.keys(FLAGSHIP_DEMOS).find((k) => k.toLowerCase() === q);
  if (exact) return FLAGSHIP_DEMOS[exact];

  for (const entry of ALIAS_MAP) {
    if (entry.keywords.some((kw) => q.includes(kw))) {
      return FLAGSHIP_DEMOS[entry.target];
    }
  }
  return null;
}

export function buildDynamicDemoReport(rawQuery) {
  const query = rawQuery.trim() || '未知方案';
  const flagship = matchFlagshipDemo(query);
  if (flagship) return flagship;

  const vsMatch = query.match(/^(.+?)\s*(?:vs|VS|对比|还是|与)\s*(.+)$/);
  const isComparison = Boolean(vsMatch);
  const entityA = vsMatch ? vsMatch[1].trim() : query;
  const entityB = vsMatch ? vsMatch[2].trim() : '';

  return {
    query,
    category: isComparison ? '技术/产品双方案 PK（演示模拟）' : '单品反吹水核查（演示模拟）',
    isComparison,
    entityA: isComparison ? entityA : undefined,
    entityB: isComparison ? entityB : undefined,
    mode: 'demo',
    generatedAt: new Date().toISOString(),
    overview: {
      verdictScore: 76,
      hypeGapIndex: 36,
      verdictBadge: isComparison
        ? `「${entityA}」与「${entityB}」演示对账：各有强弱边界，切忌盲信跑分榜单`
        : `「${query}」演示对账：核心卖点基本成立，但需警惕隐性使用成本`,
      summary: `当前处于免密钥高保真演示模式（Demo Mode）。对于内置 10 大旗舰案例外的新增自定义词「${query}」，系统为您生成了标准双向对账结构框架；在服务端配置 ZHIHU_ACCESS_SECRET 后，将立即自动切换为实时知乎开放平台全量数据检索与直答深度核查。`,
    },
    radarScores: [
      { dimension: '核心能力兑现', officialScore: 94, zhihuScore: 81 },
      { dimension: '真实性价比', officialScore: 90, zhihuScore: 73 },
      { dimension: '长期稳定性', officialScore: 91, zhihuScore: 77 },
      { dimension: '售后/社区文档', officialScore: 88, zhihuScore: 79 },
      { dimension: '隐性门槛控制', officialScore: 86, zhihuScore: 64 },
    ],
    reconciliationMatrix: [
      {
        dimension: isComparison ? `${entityA} vs ${entityB} 核心能力兑现` : '官方核心卖点兑现度',
        officialClaim: isComparison
          ? `双方官网均将「${entityA}」与「${entityB}」标榜为同档位最优解，强调极限场景峰值指标。`
          : `官方与全网通稿重点强调「${query}」具备行业领先表现与无门槛开箱体验。`,
        zhihuReality: `知乎实测普遍建议以“常态 8 折”看待极限峰值参数，并重点核实边缘场景下的稳定性衰减。`,
        verdict: 'verified',
        evidenceCount: 16,
        citations: [
          {
            title: `深度体验「${query}」后的真实利弊复盘（演示模拟来源）`,
            author: '知乎实测观察员',
            authorBadgeText: '演示模拟数据',
            authorityLevel: '3',
            voteUpCount: 684,
            url: 'https://www.zhihu.com/',
            excerpt: '主流高频功能确实能打，但宣传海报里的极限数据看看就好，真实体验要算上综合成本。',
            topComments: ['评论区提醒：购买/选型前建议先去知乎搜“关键词 + 后悔/缺点”做一次排雷。'],
          },
        ],
      },
      {
        dimension: '隐性成本与维护门槛',
        officialClaim: '宣传页面多突出首购价格或基础免费版，淡化长期维护或周边配套成本。',
        zhihuReality: '一线用户反馈实际长期投入（配件/维保/迁移成本/学习曲线）往往高于首屏预期。',
        verdict: 'exaggerated',
        evidenceCount: 12,
        citations: [
          {
            title: `选择「${query}」前没人主动告诉你的细节（演示模拟来源）`,
            author: '踩坑避雷记录',
            authorBadgeText: '演示模拟数据',
            authorityLevel: '2',
            voteUpCount: 392,
            url: 'https://www.zhihu.com/',
            excerpt: '真正用满三个月后才发现，配套生态和后续维护投入才是拉高总成本的关键。',
            topComments: [],
          },
        ],
      },
    ],
    pitfalls: {
      knownFlaws: [
        `「${query}」在高压、复杂或非标场景下往往存在宣传中未细说的性能折扣。`,
        '配套附件、迁移或后续维护存在容易被忽略的隐性时间与资金成本。',
        '真实上手体验受个人基础条件/团队基建水平影响较大，不宜盲抄大厂方案。',
      ],
      marketingHypes: [
        '“实验室极限参数当作日常标准体验”：实际使用请按宣传值的 75%~85% 评估。',
        '“零学习与零维护成本”：任何复杂产品或技术栈都有不可避免的排错边界。',
      ],
      suitableFor: [`明确需要「${query}」核心优势、且已提前预估隐性成本的理性决策者`],
      notSuitableFor: ['仅看宣传海报或单一 KOL 推荐即下单的冲动型用户'],
    },
    alternatives: [
      { name: '同类高口碑成熟方案', reason: '社区排坑经验更丰富，虽然参数未必最激进，但长期确定性最高。' },
      { name: '轻量化低成本平替方案', reason: '适合尚未确认核心刚需前用来低成本试错验证。' },
    ],
    followupPresets: [
      `如果预算有限，选「${query}」最需要注意哪一个隐藏成本？`,
      '有哪些不可忽视的一票否决级缺点？',
    ],
    rawSources: {
      globalSources: [],
      zhihuSources: [],
    },
  };
}

/**
 * 演示模式下的智能场景追问响应器
 */
export function answerDemoFollowUp(report, question) {
  const q = (question || '').toLowerCase();
  const flaws = report?.pitfalls?.knownFlaws || [];
  const hypes = report?.pitfalls?.marketingHypes || [];
  const suitable = report?.pitfalls?.suitableFor || [];
  const notSuitable = report?.pitfalls?.notSuitableFor || [];
  const alts = report?.alternatives || [];

  const matchedFacts = [];
  if (q.match(/预算|钱|贵|成本|性价比|保费|维保/)) {
    matchedFacts.push(`**成本与性价比提醒**：${flaws[flaws.length - 1] || flaws[0] || '注意核算后续隐性维护成本。'}`);
    if (alts.length) {
      matchedFacts.push(`若对价格更敏感，可重点考虑替代方案 **${alts[0].name}**（${alts[0].reason}）。`);
    }
  }
  if (q.match(/缺点|后悔|坑|问题|短板|否决/)) {
    matchedFacts.push(`**最高频踩坑点**：\n- ${flaws.slice(0, 2).join('\n- ')}`);
  }
  if (q.match(/适合|家庭|团队|出差|夏天|冬天|大湾区|香港|我/)) {
    matchedFacts.push(`**场景匹配判定**：\n- 适用条件：${suitable.join('；')}\n- 劝退红线：${notSuitable.join('；')}`);
  }

  if (matchedFacts.length === 0) {
    matchedFacts.push(
      `结合「${report.query}」的知乎实测档案（推荐指数 ${report.overview.verdictScore}/100，吹水指数 ${report.overview.hypeGapIndex}/100）：\n` +
        `1. **核心利弊**：${report.overview.verdictBadge}\n` +
        `2. **需核对的营销滤镜**：${hypes[0] || '注意宣传与实测预期差'}\n` +
        `3. **最大风险项**：${flaws[0] || '暂无'}\n` +
        `建议先对照“劝退人群画像”（${notSuitable[0] || '无'}）自查是否命中红线；如未命中，整体属于可入手区间。`
    );
  }

  return matchedFacts.join('\n\n');
}
