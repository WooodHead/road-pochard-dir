import { useEffect } from "react";
import { Link } from "@tanstack/react-router";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../data/collections";
import { DEFAULT_INPUT, estimateFeedbackCost, formatUsd, itemsBySlug, logoPath, previewPath } from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { categoryLabel, modelLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  table?: { headers: string[]; rows: string[][] };
}

export interface GuideDoc {
  slug: string;
  locale: string;
  title: string;
  summary: string;
  updatedAt: string;
  readMin: number;
  sections: GuideSection[];
}

export function CompareListPage({ msg, locale, extraTools }: { msg: Messages; locale: string; extraTools?: string }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  const customSlugs = (extraTools ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => Boolean(itemsBySlug[s]));

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navCompare}</div>
          <h1>{msg.compareTitle}</h1>
          <p className="rp-lead">{msg.compareSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          {customSlugs.length >= 2 && (
            <div className="rp-panel" style={{ marginBottom: 24 }}>
              <h2 style={{ marginBottom: 14 }}>{customSlugs.map((s) => itemsBySlug[s].name).join(" vs ")}</h2>
              <div className="rp-table-wrap">
                <table className="rp-table">
                  <thead>
                    <tr>
                      <th>{msg.colPlatform}</th>
                      <th>{msg.colModel}</th>
                      <th>{msg.colTier}</th>
                      <th style={{ textAlign: "right" }}>{msg.colMonthly}</th>
                      <th style={{ textAlign: "right" }}>{msg.colAnnual}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customSlugs.map((s) => {
                      const it = itemsBySlug[s];
                      const est = estimateFeedbackCost(it, DEFAULT_INPUT);
                      return (
                        <tr key={s}>
                          <td data-label={msg.colPlatform}><Link to="/$" params={{ _splat: `tools/${s}` }}>{it.name}</Link></td>
                          <td data-label={msg.colModel}>{modelLabel(it.pricing.billingModel, locale)}</td>
                          <td data-label={msg.colTier}>{est.tierName}</td>
                          <td data-label={msg.colMonthly} className="rp-num">{formatUsd(est.monthlyUsd)}</td>
                          <td data-label={msg.colAnnual} className="rp-num">{formatUsd(est.annualUsd)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div className="rp-list-grid">
            {COMPARE_PAIRS.map((p) => {
              const a = itemsBySlug[p.a];
              const b = itemsBySlug[p.b];
              if (!a || !b) return null;
              return (
                <Link key={p.slug} to="/$" params={{ _splat: `compare/${p.slug}` }} className="rp-link-card">
                  <h2 style={{ fontSize: "1.08rem" }}>{a.name} vs {b.name}</h2>
                  <p className="rp-section-sub">{isZh ? p.angleZh : p.angle}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export function CompareDetailPage({ msg, locale, slug }: { msg: Messages; locale: string; slug: string }) {
  const pair = COMPARE_PAIRS.find((p) => p.slug === slug);
  if (!pair) return null;
  const a = itemsBySlug[pair.a];
  const b = itemsBySlug[pair.b];
  if (!a || !b) return null;
  const isZh = locale === "zh" || locale === "zh-tw";
  const workloads = [
    { label: isZh ? "25 投票人 / 2 席位 / 1 看板" : "25 voters · 2 seats · 1 board", inp: { voters: 25, seats: 2, portals: 1, cycle: "annual" as const } },
    { label: isZh ? "100 投票人 / 3 席位 / 1 看板" : "100 voters · 3 seats · 1 board", inp: { voters: 100, seats: 3, portals: 1, cycle: "annual" as const } },
    { label: isZh ? "500 投票人 / 5 席位 / 2 看板" : "500 voters · 5 seats · 2 boards", inp: { voters: 500, seats: 5, portals: 2, cycle: "annual" as const } },
    { label: isZh ? "2,000 投票人 / 10 席位 / 5 看板" : "2k voters · 10 seats · 5 boards", inp: { voters: 2000, seats: 10, portals: 5, cycle: "annual" as const } },
    { label: isZh ? "5,000 投票人 / 15 席位 / 8 看板" : "5k voters · 15 seats · 8 boards", inp: { voters: 5000, seats: 15, portals: 8, cycle: "annual" as const } },
  ];

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb">
            <Link to="/">{msg.navDirectory}</Link> / <Link to="/$" params={{ _splat: "compare" }}>{msg.navCompare}</Link> / {a.name} vs {b.name}
          </div>
          <h1>{a.name} vs {b.name}</h1>
          <p className="rp-lead">{isZh ? pair.angleZh : pair.angle}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-pricing-grid" style={{ marginBottom: 24 }}>
            {[a, b].map((it) => (
              <div key={it.slug} className="rp-panel">
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                  <img src={logoPath(it.slug)} alt="" width={28} height={28} style={{ borderRadius: 6 }} />
                  <h2 style={{ fontSize: "1.2rem" }}><Link to="/$" params={{ _splat: `tools/${it.slug}` }}>{it.name}</Link></h2>
                </div>
                <p className="rp-section-sub" style={{ marginBottom: 12 }}>{it.summary}</p>
                <div className="rp-kv-list">
                  <div className="rp-kv-row"><span>{msg.colModel}</span><span>{modelLabel(it.pricing.billingModel, locale)}</span></div>
                  <div className="rp-kv-row"><span>{msg.toolFreeTier}</span><span>{it.pricing.freeTierSummary}</span></div>
                  <div className="rp-kv-row"><span>{msg.toolOfficialPricing}</span><a href={it.pricing.pricingUrl} target="_blank" rel="noopener noreferrer">{msg.btnOfficial}</a></div>
                </div>
              </div>
            ))}
          </div>

          <h2 style={{ marginBottom: 14 }}>{isZh ? "不同规模年付月均费用对比" : "Estimated monthly cost across workloads (annual billing)"}</h2>
          <div className="rp-table-wrap">
            <table className="rp-table">
              <thead>
                <tr>
                  <th>{isZh ? "团队规模" : "Workload"}</th>
                  <th style={{ textAlign: "right" }}>{a.name}</th>
                  <th style={{ textAlign: "right" }}>{b.name}</th>
                </tr>
              </thead>
              <tbody>
                {workloads.map((w) => {
                  const ea = estimateFeedbackCost(a, w.inp);
                  const eb = estimateFeedbackCost(b, w.inp);
                  return (
                    <tr key={w.label}>
                      <td data-label={isZh ? "团队规模" : "Workload"}>{w.label}</td>
                      <td data-label={a.name} className="rp-num">{ea.status === "custom" ? "Custom" : `${formatUsd(ea.monthlyUsd)} (${ea.tierName})`}</td>
                      <td data-label={b.name} className="rp-num">{eb.status === "custom" ? "Custom" : `${formatUsd(eb.monthlyUsd)} (${eb.tierName})`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}

export function BudgetListPage({ msg, locale }: { msg: Messages; locale: string }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navBudget}</div>
          <h1>{msg.budgetTitle}</h1>
          <p className="rp-lead">{msg.budgetSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-list-grid">
            {BUDGET_SCENARIOS.map((sc) => {
              const a = itemsBySlug[sc.a];
              const b = itemsBySlug[sc.b];
              return (
                <Link key={sc.slug} to="/$" params={{ _splat: `budget/${sc.slug}` }} className="rp-link-card">
                  <h2 style={{ fontSize: "1.05rem" }}>{isZh ? sc.titleZh : sc.title}</h2>
                  <p className="rp-section-sub">
                    {a?.name ?? sc.a} vs {b?.name ?? sc.b} · {sc.cycle}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

export function BudgetDetailPage({ msg, locale, slug }: { msg: Messages; locale: string; slug: string }) {
  const sc = BUDGET_SCENARIOS.find((s) => s.slug === slug);
  if (!sc) return null;
  const isZh = locale === "zh" || locale === "zh-tw";
  const a = itemsBySlug[sc.a];
  const b = itemsBySlug[sc.b];
  const baseInp = { voters: sc.voters, seats: sc.seats, portals: sc.portals, cycle: sc.cycle };
  const grownInp = { ...baseInp, voters: sc.voters * 2, seats: Math.min(25, sc.seats + 3) };
  const rows = [a, b].filter(Boolean);

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb">
            <Link to="/">{msg.navDirectory}</Link> / <Link to="/$" params={{ _splat: "budget" }}>{msg.navBudget}</Link> / {isZh ? sc.titleZh : sc.title}
          </div>
          <h1>{isZh ? sc.titleZh : sc.title}</h1>
          <p className="rp-lead">
            {sc.voters.toLocaleString("en-US")} voters · {sc.seats} seats · {sc.portals} portals · {sc.cycle}
          </p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-table-wrap">
            <table className="rp-table">
              <thead>
                <tr>
                  <th>{msg.colPlatform}</th>
                  <th style={{ textAlign: "right" }}>{isZh ? "当前规模月费" : "Current monthly"}</th>
                  <th style={{ textAlign: "right" }}>{isZh ? "扩容后月费（2倍投票人+3席）" : "Scaled monthly (2× voters +3 seats)"}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((it) => {
                  const e1 = estimateFeedbackCost(it, baseInp);
                  const e2 = estimateFeedbackCost(it, grownInp);
                  return (
                    <tr key={it.slug}>
                      <td data-label={msg.colPlatform}><Link to="/$" params={{ _splat: `tools/${it.slug}` }}>{it.name}</Link></td>
                      <td data-label={isZh ? "当前规模月费" : "Current monthly"} className="rp-num">{e1.status === "custom" ? "Custom" : `${formatUsd(e1.monthlyUsd)} (${e1.tierName})`}</td>
                      <td data-label={isZh ? "扩容后月费" : "Scaled monthly"} className="rp-num">{e2.status === "custom" ? "Custom" : `${formatUsd(e2.monthlyUsd)} (${e2.tierName})`}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: 20 }}>
            <a
              href={`/api/export/sample?voters=${sc.voters}&seats=${sc.seats}&portals=${sc.portals}&cycle=${sc.cycle}`}
              className="rp-btn rp-btn-primary"
            >
              {msg.btnDownloadSample}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

export function GuidesListPage({ msg, locale }: { msg: Messages; locale: string }) {
  const isZh = locale === "zh" || locale === "zh-tw";
  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navGuides}</div>
          <h1>{msg.guidesTitle}</h1>
          <p className="rp-lead">{msg.guidesSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-list-grid">
            {GUIDES.map((g) => (
              <Link key={g.slug} to="/$" params={{ _splat: `guides/${g.slug}` }} className="rp-link-card">
                <span className="rp-mono" style={{ fontSize: "0.78rem", color: "var(--rp-muted)" }}>{g.updatedAt} · {g.readMin} min</span>
                <h2 style={{ fontSize: "1.12rem" }}>{isZh ? g.titleZh : g.title}</h2>
                <p className="rp-section-sub">{isZh ? g.summaryZh : g.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function GuideDetailPage({ msg, locale, slug, guideDoc }: { msg: Messages; locale: string; slug: string; guideDoc?: GuideDoc | null }) {
  const meta = GUIDES.find((g) => g.slug === slug);
  const doc = guideDoc ?? null;
  if (!meta) return null;
  const isZh = locale === "zh" || locale === "zh-tw";

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb">
            <Link to="/">{msg.navDirectory}</Link> / <Link to="/$" params={{ _splat: "guides" }}>{msg.navGuides}</Link>
          </div>
          <h1>{doc?.title ?? (isZh ? meta.titleZh : meta.title)}</h1>
          <p className="rp-lead">{doc?.summary ?? (isZh ? meta.summaryZh : meta.summary)}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <article className="rp-prose">
            {(doc?.sections ?? []).map((sec) => (
              <section key={sec.heading}>
                <h2>{sec.heading}</h2>
                {sec.paragraphs.map((p, idx) => <p key={idx} style={{ marginTop: 10 }}>{p}</p>)}
                {sec.bullets && sec.bullets.length > 0 && (
                  <ul style={{ marginTop: 10 }}>
                    {sec.bullets.map((b, i) => <li key={i}>{b}</li>)}
                  </ul>
                )}
                {sec.table && (
                  <div className="rp-table-wrap" style={{ marginTop: 14 }}>
                    <table className="rp-table">
                      <thead>
                        <tr>{sec.table.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                      </thead>
                      <tbody>
                        {sec.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            {r.map((cell, ci) => <td key={ci} data-label={sec.table!.headers[ci]}>{cell}</td>)}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
            <div className="rp-notice">{msg.disclaimerShort}</div>
          </article>
        </div>
      </section>
    </>
  );
}

export function ToolDetailPage({ msg, locale, slug }: { msg: Messages; locale: string; slug: string }) {
  const it = itemsBySlug[slug];
  useEffect(() => {
    if (it) trackEvent("tool_opened", slug);
  }, [it, slug]);
  if (!it) return null;

  const est = estimateFeedbackCost(it, DEFAULT_INPUT);
  const related = COMPARE_PAIRS.filter((p) => p.a === slug || p.b === slug);

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {it.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
            <img src={logoPath(it.slug)} alt="" width={36} height={36} style={{ borderRadius: 8 }} />
            <h1 style={{ margin: 0 }}>{it.name}</h1>
          </div>
          <p className="rp-lead" style={{ marginTop: 12 }}>{it.summary}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-detail-grid">
            <div>
              <img className="rp-detail-shot" src={previewPath(it.slug)} alt={`${it.name} homepage preview`} width={960} height={600} />
              {it.pricing.tiers && it.pricing.tiers.length > 0 && (
                <div style={{ marginTop: 24 }}>
                  <h2 style={{ marginBottom: 12 }}>Published USD Tiers</h2>
                  <div className="rp-table-wrap">
                    <table className="rp-table">
                      <thead>
                        <tr>
                          <th>Tier</th>
                          <th style={{ textAlign: "right" }}>Annual / mo</th>
                          <th style={{ textAlign: "right" }}>Monthly</th>
                          <th style={{ textAlign: "right" }}>Max Voters</th>
                          <th style={{ textAlign: "right" }}>Max Seats</th>
                        </tr>
                      </thead>
                      <tbody>
                        {it.pricing.tiers.map((t) => (
                          <tr key={t.name}>
                            <td data-label="Tier">{t.name}{t.perSeat ? " / seat" : ""}</td>
                            <td data-label="Annual / mo" className="rp-num">{formatUsd(t.annualMonthly)}</td>
                            <td data-label="Monthly" className="rp-num">{formatUsd(t.monthly)}</td>
                            <td data-label="Max Voters" className="rp-num">{t.maxVoters ? t.maxVoters.toLocaleString("en-US") : "—"}</td>
                            <td data-label="Max Seats" className="rp-num">{t.maxSeats ? t.maxSeats : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
            <aside className="rp-panel">
              <h2 style={{ fontSize: "1.1rem", marginBottom: 14 }}>{it.pricing.priceLabel}</h2>
              <div className="rp-kv-list">
                <div className="rp-kv-row"><span>{msg.toolCategory}</span><span>{categoryLabel(it.categoryKey, locale)}</span></div>
                <div className="rp-kv-row"><span>{msg.colModel}</span><span>{modelLabel(it.pricing.billingModel, locale)}</span></div>
                <div className="rp-kv-row"><span>250 voters / 3 seats</span><span className="rp-mono">{formatUsd(est.monthlyUsd)}</span></div>
                <div className="rp-kv-row"><span>{msg.toolFreeTier}</span><span>{it.pricing.freeTierSummary}</span></div>
                {it.pricing.ossLicense && <div className="rp-kv-row"><span>{msg.toolLicense}</span><span>{it.pricing.ossLicense}</span></div>}
                {it.pricing.githubStars ? <div className="rp-kv-row"><span>{msg.toolStars}</span><span className="rp-mono">{it.pricing.githubStars.toLocaleString("en-US")}</span></div> : null}
              </div>
              <p className="rp-section-sub" style={{ marginTop: 14, fontSize: "0.85rem" }}>{it.pricing.note}</p>
              <div style={{ display: "grid", gap: 10, marginTop: 18 }}>
                <a href={it.pricing.pricingUrl} target="_blank" rel="noopener noreferrer" className="rp-btn rp-btn-primary" onClick={() => trackEvent("price_opened", it.slug)}>
                  {msg.toolOfficialPricing}
                </a>
                <a href={it.website} target="_blank" rel="noopener noreferrer" className="rp-btn rp-btn-ghost">
                  {msg.btnOfficial}
                </a>
              </div>
              {related.length > 0 && (
                <div style={{ marginTop: 22 }}>
                  <h3 style={{ fontSize: "0.95rem", marginBottom: 10 }}>{msg.toolCompareWith}</h3>
                  <div style={{ display: "grid", gap: 6 }}>
                    {related.map((p) => (
                      <Link key={p.slug} to="/$" params={{ _splat: `compare/${p.slug}` }} style={{ fontSize: "0.88rem" }}>
                        {itemsBySlug[p.a]?.name ?? p.a} vs {itemsBySlug[p.b]?.name ?? p.b}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
