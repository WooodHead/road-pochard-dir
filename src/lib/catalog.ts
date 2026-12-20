import rawCatalog from "../data/catalog.json";

export type CategoryKey =
  | "feedback-board"
  | "product-roadmap"
  | "changelog"
  | "bug-widget"
  | "voice-of-customer"
  | "oss-self-hosted";

export type BillingModel =
  | "flat-rate"
  | "per-seat"
  | "voter-tiered"
  | "enterprise-quote"
  | "self-hosted-oss";

export interface FeedbackTier {
  name: string;
  annualMonthly: number;
  monthly: number;
  perSeat?: boolean;
  includedSeats?: number;
  extraSeatMonthly?: number;
  maxVoters?: number;
  maxSeats?: number;
  maxPortals?: number;
  overagePer100Voters?: number;
}

export interface FeedbackPricing {
  billingModel: BillingModel;
  priceLabel: string;
  planName: string;
  pricingUrl: string;
  annualDiscountPct: number;
  hasPublishedMonthly: boolean;
  note: string;
  freeTierSummary: string;
  ossLicense?: string;
  githubStars?: number;
  tiers?: FeedbackTier[];
}

export interface FeedbackItem {
  slug: string;
  name: string;
  categoryKey: CategoryKey;
  website: string;
  summary: string;
  pricing: FeedbackPricing;
}

export interface FeedbackInput {
  voters: number;
  seats: number;
  portals: number;
  cycle: "annual" | "monthly";
}

export interface FeedbackEstimate {
  status: "priced" | "free" | "oss" | "custom";
  monthlyUsd: number | null;
  annualUsd: number | null;
  tierName: string;
  reason: string;
  overageUsd: number;
}

export const DEFAULT_INPUT: FeedbackInput = {
  voters: 250,
  seats: 3,
  portals: 1,
  cycle: "annual",
};

export const items: FeedbackItem[] = (
  rawCatalog as Array<Omit<FeedbackItem, "pricing"> & { pricing: Partial<FeedbackPricing> }>
).map((it) => {
  const pr = it.pricing;
  const billingModel: BillingModel = pr.billingModel ?? "enterprise-quote";
  const isOss = billingModel === "self-hosted-oss";
  return {
    ...it,
    pricing: {
      billingModel,
      priceLabel: pr.priceLabel ?? (isOss ? `Self-hosted ($0 ${pr.ossLicense ?? "OSS"})` : "Custom quote"),
      planName: pr.planName ?? (isOss ? pr.ossLicense ?? "OSS" : "Custom"),
      pricingUrl:
        pr.pricingUrl === undefined
          ? it.website.replace(/\/$/, "") + "/pricing"
          : pr.pricingUrl === ""
            ? it.website
            : pr.pricingUrl.startsWith("/")
              ? it.website.replace(/\/$/, "") + pr.pricingUrl
              : pr.pricingUrl,
      annualDiscountPct: pr.annualDiscountPct ?? 0,
      hasPublishedMonthly: pr.hasPublishedMonthly ?? false,
      note: pr.note ?? "Verify current pricing and limits directly with vendor.",
      freeTierSummary: pr.freeTierSummary ?? (isOss ? "Self-hosted license free" : "Check vendor site"),
      ossLicense: pr.ossLicense,
      githubStars: pr.githubStars,
      tiers: pr.tiers,
    },
  };
});

export const itemsBySlug: Record<string, FeedbackItem> = Object.fromEntries(items.map((it) => [it.slug, it]));
export const pricedItems: FeedbackItem[] = items.filter(
  (it) => it.pricing.billingModel === "self-hosted-oss" || (it.pricing.tiers && it.pricing.tiers.length > 0),
);
export const commercialPricedItems: FeedbackItem[] = items.filter((it) => it.pricing.tiers && it.pricing.tiers.length > 0);
export const ossItems: FeedbackItem[] = items.filter((it) => it.pricing.billingModel === "self-hosted-oss");

function computeTierMonthly(t: FeedbackTier, inp: FeedbackInput): { total: number; overage: number } {
  const base = inp.cycle === "annual" ? t.annualMonthly : t.monthly;
  let total = t.perSeat ? base * Math.max(1, inp.seats) : base;
  let overage = 0;

  if (!t.perSeat && t.extraSeatMonthly && t.includedSeats !== undefined && inp.seats > t.includedSeats) {
    const c = (inp.seats - t.includedSeats) * t.extraSeatMonthly;
    total += c;
    overage += c;
  }
  if (t.overagePer100Voters && t.maxVoters !== undefined && inp.voters > t.maxVoters) {
    const blocks = Math.ceil((inp.voters - t.maxVoters) / 100);
    const c = blocks * t.overagePer100Voters;
    total += c;
    overage += c;
  }
  return { total: Math.round(total * 100) / 100, overage: Math.round(overage * 100) / 100 };
}

function tierFits(t: FeedbackTier, inp: FeedbackInput): boolean {
  if (t.maxSeats !== undefined && t.maxSeats > 0 && inp.seats > t.maxSeats && !t.extraSeatMonthly) return false;
  if (t.maxPortals !== undefined && t.maxPortals > 0 && inp.portals > t.maxPortals) return false;
  if (t.maxVoters !== undefined && inp.voters > t.maxVoters && !t.overagePer100Voters) return false;
  return true;
}

export function estimateFeedbackCost(item: FeedbackItem, inp: FeedbackInput): FeedbackEstimate {
  const p = item.pricing;
  if (p.billingModel === "self-hosted-oss") {
    return { status: "oss", monthlyUsd: 0, annualUsd: 0, tierName: p.ossLicense || "OSS", reason: "Software $0; hosting excluded.", overageUsd: 0 };
  }
  if (!p.tiers || p.tiers.length === 0) {
    return { status: "custom", monthlyUsd: null, annualUsd: null, tierName: "Custom", reason: p.priceLabel, overageUsd: 0 };
  }
  for (const tier of p.tiers) {
    if (tierFits(tier, inp)) {
      const { total, overage } = computeTierMonthly(tier, inp);
      return {
        status: total === 0 ? "free" : "priced",
        monthlyUsd: total,
        annualUsd: Math.round(total * 12 * 100) / 100,
        tierName: tier.name,
        reason: overage > 0 ? `Incl. $${overage.toFixed(0)}/mo add-ons` : `${tier.name} covers team`,
        overageUsd: overage,
      };
    }
  }
  return { status: "custom", monthlyUsd: null, annualUsd: null, tierName: "Custom", reason: "Exceeds published self-serve caps", overageUsd: 0 };
}

export function formatUsd(n: number | null | undefined, dec = false): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "Custom";
  if (n === 0) return "$0";
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: dec ? 2 : 0,
    maximumFractionDigits: dec ? 2 : 0,
  });
}

export function logoPath(slug: string): string {
  return `/media/items/logos/${slug}.png`;
}

export function previewPath(slug: string): string {
  return `/media/items/previews/${slug}.jpg`;
}

export interface ArchetypeWinner {
  key: "flat-rate" | "per-seat" | "voter-tiered" | "oss";
  item: FeedbackItem | null;
  est: FeedbackEstimate | null;
}

export function computeArchetypeWinners(inp: FeedbackInput): ArchetypeWinner[] {
  const bestFor = (model: BillingModel): { item: FeedbackItem | null; est: FeedbackEstimate | null } => {
    const cands = commercialPricedItems
      .filter((it) => it.pricing.billingModel === model)
      .map((it) => ({ item: it, est: estimateFeedbackCost(it, inp) }))
      .filter((r) => r.est.monthlyUsd !== null && r.est.monthlyUsd > 0)
      .sort((a, b) => (a.est.monthlyUsd ?? 0) - (b.est.monthlyUsd ?? 0));
    if (cands.length > 0) return cands[0];
    const free = commercialPricedItems
      .filter((it) => it.pricing.billingModel === model)
      .map((it) => ({ item: it, est: estimateFeedbackCost(it, inp) }))
      .filter((r) => r.est.monthlyUsd !== null);
    return free[0] ?? { item: null, est: null };
  };

  const topOss = [...ossItems].sort((a, b) => (b.pricing.githubStars ?? 0) - (a.pricing.githubStars ?? 0))[0] ?? null;

  return [
    { key: "flat-rate", ...bestFor("flat-rate") },
    { key: "per-seat", ...bestFor("per-seat") },
    { key: "voter-tiered", ...bestFor("voter-tiered") },
    { key: "oss", item: topOss, est: topOss ? estimateFeedbackCost(topOss, inp) : null },
  ];
}
