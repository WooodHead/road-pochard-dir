export interface ComparePair {
  slug: string;
  a: string;
  b: string;
  angle: string;
  angleZh: string;
}

export interface BudgetScenario {
  slug: string;
  voters: number;
  seats: number;
  portals: number;
  cycle: "annual" | "monthly";
  a: string;
  b: string;
  title: string;
  titleZh: string;
}

export interface GuideMeta {
  slug: string;
  title: string;
  titleZh: string;
  summary: string;
  summaryZh: string;
  updatedAt: string;
  readMin: number;
}

export const COMPARE_PAIRS: ComparePair[] = [
  { slug: "canny-vs-frill", a: "canny", b: "frill", angle: "Tracked voters $79+ vs flat $25–$349", angleZh: "按追踪用户 79 美元起 vs 固定包月 25 至 349 美元" },
  { slug: "canny-vs-featurebase", a: "canny", b: "featurebase", angle: "Voter tiers vs $29–$99 per seat", angleZh: "按追踪用户分档 vs 每席位 29 至 99 美元" },
  { slug: "canny-vs-sleekplan", a: "canny", b: "sleekplan", angle: "$79 100-voter Pro vs $13–$38 flat", angleZh: "79 美元百人档 vs 13 至 38 美元不限投票人" },
  { slug: "canny-vs-userjolt", a: "canny", b: "userjolt", angle: "25 free voters vs $32 flat unlimited admins", angleZh: "25 名免费投票人 vs 32 美元不限管理员" },
  { slug: "canny-vs-upvoty", a: "canny", b: "upvoty", angle: "Tracked-user cliff vs $15–$49 flat", angleZh: "追踪人数升档 vs 15 至 49 美元固定档" },
  { slug: "canny-vs-convas", a: "canny", b: "convas", angle: "$79 Pro vs $15 + $15/100 extra voters", angleZh: "79 美元专业档 vs 15 美元加每百人 15 美元" },
  { slug: "featurebase-vs-frill", a: "featurebase", b: "frill", angle: "Per-seat scaling vs unlimited admins", angleZh: "按席位递增 vs 全部付费档不限管理席位" },
  { slug: "featurebase-vs-sleekplan", a: "featurebase", b: "sleekplan", angle: "$29/seat Growth vs $13 3-seat Starter", angleZh: "每席位 29 美元 vs 13 美元含 3 席位" },
  { slug: "featurebase-vs-userjolt", a: "featurebase", b: "userjolt", angle: "Per-seat vs $32 flat unlimited admins", angleZh: "按席位收费 vs 32 美元不限管理员" },
  { slug: "featurebase-vs-productlane", a: "featurebase", b: "productlane", angle: "$29–$99/seat suites compared", angleZh: "两家 29 至 99 美元席位套件对比" },
  { slug: "frill-vs-userjolt", a: "frill", b: "userjolt", angle: "$25 Startup 50 ideas vs $32 5 boards", angleZh: "25 美元起步档 vs 32 美元五看板" },
  { slug: "frill-vs-upvoty", a: "frill", b: "upvoty", angle: "$25 unlimited widgets vs $15 Power", angleZh: "25 美元不限组件 vs 15 美元单项目" },
  { slug: "frill-vs-sleekplan", a: "frill", b: "sleekplan", angle: "Unlimited admins vs 3/10 seat tiers", angleZh: "不限管理席位 vs 3 与 10 席位阶梯" },
  { slug: "sleekplan-vs-supahub", a: "sleekplan", b: "supahub", angle: "$13 3-seat Starter vs $15 2-admin", angleZh: "13 美元 3 席位 vs 15 美元 2 管理员" },
  { slug: "sleekplan-vs-usersurge", a: "sleekplan", b: "usersurge", angle: "$13 Starter vs $15 FeedBear Lite", angleZh: "13 美元入门 vs 15 美元单席位入门" },
  { slug: "productlift-vs-hellonext", a: "productlift", b: "hellonext", angle: "$19 2-seat vs $50 5-seat FeatureOS", angleZh: "19 美元 2 席位 vs 50 美元 5 席位" },
  { slug: "productlift-vs-savio", a: "productlift", b: "savio", angle: "$19–$129 flat vs $39 + $23 extra seat", angleZh: "19 至 129 美元固定档 vs 额外席位 23 美元" },
  { slug: "userjolt-vs-wishkit", a: "userjolt", b: "wishkit", angle: "$32 5-board workspace vs $12.50 2-project", angleZh: "32 美元五看板 vs 12.5 美元两项目" },
  { slug: "prodcamp-vs-rapidr", a: "prodcamp", b: "rapidr", angle: "Free 2 admins vs $49 5-seat Startup", angleZh: "免费 2 管理员 vs 49 美元 5 席位" },
  { slug: "userback-vs-bugherd", a: "userback", b: "bugherd", angle: "$39 5-seat Team vs $42 Standard", angleZh: "39 美元 5 席位 vs 42 美元标准档" },
  { slug: "userback-vs-gleap", a: "userback", b: "gleap", angle: "Free 2 seats vs $29–$299 feedback suite", angleZh: "免费 2 席位 vs 29 至 299 美元套件" },
  { slug: "jam-dev-vs-ruttl", a: "jam-dev", b: "ruttl", angle: "$14/creator bug replay vs $18/user", angleZh: "每创作者 14 美元 vs 每用户 18 美元" },
  { slug: "beamer-vs-announcekit", a: "beamer", b: "announcekit", angle: "$49 Starter vs $49/$59 separate modules", angleZh: "49 美元入门档 vs 按模块 49 与 59 美元" },
  { slug: "beamer-vs-releasenotes-io", a: "beamer", b: "releasenotes-io", angle: "$49–$249 suite vs $39/project changelog", angleZh: "49 至 249 美元套件 vs 每项目 39 美元" },
  { slug: "feedback-fish-vs-wishkit", a: "feedback-fish", b: "wishkit", angle: "$19 flat widget vs $12.50 2-project", angleZh: "19 美元轻量组件 vs 12.5 美元两项目" },
  { slug: "linear-vs-prodpad", a: "linear", b: "prodpad", angle: "$10/seat issue tracker vs $44/seat PM", angleZh: "每席位 10 美元研发看板 vs 44 美元规划工具" },
  { slug: "fider-vs-clearflask", a: "fider", b: "clearflask", angle: "AGPL-3.0 classic vs Apache-2.0 portal", angleZh: "AGPL-3.0 经典款 vs Apache-2.0 许可" },
  { slug: "fider-vs-logchimp", a: "fider", b: "logchimp", angle: "Go+React self-host vs MIT/EE Node stack", angleZh: "AGPL-3.0 自建 vs MIT 核心加企业版" },
];

export const BUDGET_SCENARIOS: BudgetScenario[] = [
  { slug: "25-voters-canny-vs-convas", voters: 25, seats: 2, portals: 1, cycle: "annual", a: "canny", b: "convas", title: "25 voters · 2 seats · free tier test", titleZh: "25 投票人 · 2 席位 · 免费起步" },
  { slug: "100-voters-canny-vs-frill", voters: 100, seats: 3, portals: 1, cycle: "annual", a: "canny", b: "frill", title: "100 voters · 3 seats · annual", titleZh: "100 投票人 · 3 席位 · 年付" },
  { slug: "250-voters-canny-vs-featurebase", voters: 250, seats: 3, portals: 1, cycle: "annual", a: "canny", b: "featurebase", title: "250 voters · 3 seats · cliff test", titleZh: "250 投票人 · 3 席位 · 升档拐点" },
  { slug: "500-voters-convas-vs-sleekplan", voters: 500, seats: 3, portals: 1, cycle: "annual", a: "convas", b: "sleekplan", title: "500 voters · 3 seats · annual", titleZh: "500 投票人 · 3 席位 · 年付" },
  { slug: "1000-voters-convas-vs-userjolt", voters: 1000, seats: 5, portals: 2, cycle: "annual", a: "convas", b: "userjolt", title: "1,000 voters · 5 seats · 2 boards", titleZh: "1,000 投票人 · 5 席位 · 2 看板" },
  { slug: "2000-voters-frill-vs-featurebase", voters: 2000, seats: 8, portals: 3, cycle: "annual", a: "frill", b: "featurebase", title: "2k voters · 8 seats · 3 boards", titleZh: "2 千投票人 · 8 席位 · 3 看板" },
  { slug: "5000-voters-canny-vs-userjolt", voters: 5000, seats: 10, portals: 5, cycle: "annual", a: "canny", b: "userjolt", title: "5k voters · 10 seats · 5 boards", titleZh: "5 千投票人 · 10 席位 · 5 看板" },
  { slug: "1-seat-supahub-vs-sleekplan", voters: 250, seats: 1, portals: 1, cycle: "annual", a: "supahub", b: "sleekplan", title: "Solo founder · 1 seat · 1 board", titleZh: "独立创始人 · 1 席位 · 单看板" },
  { slug: "2-seats-productlift-vs-wishkit", voters: 500, seats: 2, portals: 2, cycle: "annual", a: "productlift", b: "wishkit", title: "2 seats · 2 projects · annual", titleZh: "2 席位 · 2 项目 · 年付" },
  { slug: "5-seats-hellonext-vs-productlift", voters: 500, seats: 5, portals: 2, cycle: "annual", a: "hellonext", b: "productlift", title: "5 seats · 2 boards · annual", titleZh: "5 席位 · 2 看板 · 年付" },
  { slug: "5-seats-usersurge-vs-savio", voters: 500, seats: 5, portals: 2, cycle: "monthly", a: "usersurge", b: "savio", title: "5 seats · monthly billing", titleZh: "5 席位 · 按月计费对比" },
  { slug: "10-seats-featurebase-vs-userjolt", voters: 1000, seats: 10, portals: 4, cycle: "annual", a: "featurebase", b: "userjolt", title: "10 seats · seat fee crossover", titleZh: "10 席位 · 按席位与固定包月拐点" },
  { slug: "10-seats-productlane-vs-supahub", voters: 1000, seats: 10, portals: 4, cycle: "annual", a: "productlane", b: "supahub", title: "10 seats · 4 boards · annual", titleZh: "10 席位 · 4 看板 · 年付" },
  { slug: "15-seats-bugherd-vs-userback", voters: 500, seats: 15, portals: 5, cycle: "annual", a: "bugherd", b: "userback", title: "15 seats · bug-widget team", titleZh: "15 席位 · 问题标注团队对比" },
  { slug: "5-seats-bugherd-vs-gleap", voters: 500, seats: 5, portals: 3, cycle: "monthly", a: "bugherd", b: "gleap", title: "5 seats · 3 apps · monthly", titleZh: "5 席位 · 3 应用 · 月付" },
  { slug: "10-seats-jam-dev-vs-ruttl", voters: 250, seats: 10, portals: 2, cycle: "annual", a: "jam-dev", b: "ruttl", title: "10 creators · visual bug reports", titleZh: "10 席位 · 视觉问题汇报对比" },
  { slug: "3-seats-beamer-vs-announcekit", voters: 500, seats: 3, portals: 1, cycle: "annual", a: "beamer", b: "announcekit", title: "3 seats · changelog & widget", titleZh: "3 席位 · 更新日志与弹窗组件" },
  { slug: "5-portals-upvoty-vs-wishkit", voters: 1000, seats: 4, portals: 5, cycle: "annual", a: "upvoty", b: "wishkit", title: "5 projects · multi-product startup", titleZh: "5 项目 · 多产品线团队" },
  { slug: "5-portals-hellonext-vs-prodcamp", voters: 1000, seats: 5, portals: 5, cycle: "annual", a: "hellonext", b: "prodcamp", title: "5 portals · 5 seats · annual", titleZh: "5 门户 · 5 席位 · 年付" },
  { slug: "20-seats-linear-vs-prodpad", voters: 1000, seats: 20, portals: 5, cycle: "annual", a: "linear", b: "prodpad", title: "20 seats · roadmap suite jump", titleZh: "20 席位 · 路线图席位成本对比" },
  { slug: "10-seats-rapidr-vs-savio", voters: 2000, seats: 10, portals: 3, cycle: "annual", a: "rapidr", b: "savio", title: "10 seats · SaaS feedback intake", titleZh: "10 席位 · 需求汇总对比" },
  { slug: "1-portal-feedback-fish-vs-supahub", voters: 100, seats: 1, portals: 1, cycle: "monthly", a: "feedback-fish", b: "supahub", title: "Solo SaaS · 1 portal · monthly", titleZh: "个人软件 · 单门户 · 月付" },
  { slug: "3-seats-releasenotes-io-vs-beamer", voters: 250, seats: 3, portals: 1, cycle: "monthly", a: "releasenotes-io", b: "beamer", title: "Release notes · monthly billing", titleZh: "版本说明工具 · 月付对比" },
  { slug: "25-seats-productlift-vs-frill", voters: 5000, seats: 25, portals: 5, cycle: "annual", a: "productlift", b: "frill", title: "25 seats · enterprise cap test", titleZh: "25 席位 · 大团队上限测算" },
];

export const GUIDES: GuideMeta[] = [
  {
    slug: "feedback-board-pricing-models-2026",
    title: "Feedback Board & Roadmap Pricing Models (2026)",
    titleZh: "2026 需求反馈板与路线图计费方式对比：固定包月、席位与追踪用户",
    summary: "Compare flat-rate unlimited-admin tools, per-seat suites, tracked-voter tiers, and open-source self-hosted portals using verified December 2026 USD data.",
    summaryZh: "基于 2026 年 12 月公开美元报价，对比固定包月、按席位收费、按追踪投票人数分档与开源自建四类方案。",
    updatedAt: "2026-12-20",
    readMin: 8,
  },
  {
    slug: "tracked-users-vs-flat-rate-cliff-math",
    title: "Tracked Users vs Flat-Rate: Pricing Cliff Math",
    titleZh: "按追踪投票人数 vs 固定包月：用户扩容后的账单拐点测算",
    summary: "See where tracked-voter overages and per-seat add-ons overtake flat-rate feedback boards across Canny, Convas, Featurebase, Frill, Sleekplan, and UserJot.",
    summaryZh: "结合 Canny、Convas、Featurebase、Frill、Sleekplan 与 UserJot 实价，拆解投票人数和席位增长后的涨价节点。",
    updatedAt: "2026-12-20",
    readMin: 8,
  },
  {
    slug: "self-hosted-feedback-boards-fider-clearflask-astuto-tco",
    title: "Self-Hosted Feedback Boards TCO: Fider, ClearFlask & LogChimp",
    titleZh: "开源自托管反馈板总成本：Fider、ClearFlask 与 LogChimp 对比",
    summary: "Review AGPL-3.0, Apache-2.0, MIT, and hybrid community licenses alongside ongoing hosting, email delivery, backup, and upgrade duties.",
    summaryZh: "梳理 AGPL-3.0、Apache-2.0、MIT 与混合社区协议差异，以及自建服务器、通知邮件、备份和升级维护投入。",
    updatedAt: "2026-12-20",
    readMin: 7,
  },
  {
    slug: "product-feedback-roadmap-rfp-checklist",
    title: "Feedback Portal & Roadmap RFP Buyer Checklist",
    titleZh: "产品需求反馈板与路线图采购检查清单",
    summary: "Key buyer questions covering private boards, SSO, branding removal, Slack/Linear/Jira sync, changelog emails, CSV exports, and renewal caps.",
    summaryZh: "汇总私密看板、单点登录、去品牌水印、工单同步、更新日志邮件、数据导出与续费规则等必问清单。",
    updatedAt: "2026-12-20",
    readMin: 7,
  },
];
