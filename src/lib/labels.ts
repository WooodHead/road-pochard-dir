import type { BillingModel, CategoryKey } from "./catalog";

export const CATEGORY_LABELS_EN: Record<CategoryKey, string> = {
  "feedback-board": "Feedback Boards",
  "product-roadmap": "Product Roadmaps",
  changelog: "Changelogs & Releases",
  "bug-widget": "Bug & Visual Widgets",
  "voice-of-customer": "Voice of Customer",
  "oss-self-hosted": "Open-Source Self-Hosted",
};

export const CATEGORY_LABELS_ZH: Record<CategoryKey, string> = {
  "feedback-board": "需求反馈看板",
  "product-roadmap": "产品路线图",
  changelog: "更新日志与发布",
  "bug-widget": "问题标注组件",
  "voice-of-customer": "用户声音收集",
  "oss-self-hosted": "开源自托管",
};

export const MODEL_LABELS_EN: Record<BillingModel | "all", string> = {
  all: "All platforms",
  "flat-rate": "Flat-rate",
  "per-seat": "Per-seat",
  "voter-tiered": "Tracked voters",
  "enterprise-quote": "Quote / Custom",
  "self-hosted-oss": "Open-source",
};

export const MODEL_LABELS_ZH: Record<BillingModel | "all", string> = {
  all: "全部工具",
  "flat-rate": "固定包月",
  "per-seat": "按席位计费",
  "voter-tiered": "按追踪用户分档",
  "enterprise-quote": "询价 / 定制",
  "self-hosted-oss": "开源自托管",
};

export function categoryLabel(key: CategoryKey, locale: string): string {
  return locale === "zh" || locale === "zh-tw" ? CATEGORY_LABELS_ZH[key] ?? key : CATEGORY_LABELS_EN[key] ?? key;
}

export function modelLabel(key: BillingModel | "all", locale: string): string {
  return locale === "zh" || locale === "zh-tw" ? MODEL_LABELS_ZH[key] ?? key : MODEL_LABELS_EN[key] ?? key;
}
