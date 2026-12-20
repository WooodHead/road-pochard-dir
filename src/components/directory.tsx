import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  computeArchetypeWinners,
  DEFAULT_INPUT,
  estimateFeedbackCost,
  formatUsd,
  items,
  logoPath,
  previewPath,
  type BillingModel,
  type FeedbackInput,
} from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { categoryLabel, modelLabel } from "../lib/labels";
import { trackEvent } from "../lib/telemetry";

const VOTER_STEPS = [25, 100, 250, 500, 1000, 2000, 5000, 10000];

interface DiscoveredRepo {
  slug: string;
  name: string;
  website: string;
  topic: string;
  stars: number;
  sourceUpdatedAt: string;
}

function closestIndex(arr: number[], value: number): number {
  let best = 0;
  let dist = Math.abs(arr[0] - value);
  for (let i = 1; i < arr.length; i++) {
    const d = Math.abs(arr[i] - value);
    if (d < dist) {
      dist = d;
      best = i;
    }
  }
  return best;
}

export function DirectoryHome({ msg, locale }: { msg: Messages; locale: string }) {
  const navigate = useNavigate();
  const [input, setInput] = useState<FeedbackInput>(DEFAULT_INPUT);
  const [modelFilter, setModelFilter] = useState<BillingModel | "all">("all");
  const [query, setQuery] = useState("");
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [discovered, setDiscovered] = useState<DiscoveredRepo[]>([]);

  useEffect(() => {
    trackEvent("directory_visit");
    fetch("/api/discovery/items")
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: DiscoveredRepo[] }>) : null))
      .then((d) => {
        if (d?.items && Array.isArray(d.items)) setDiscovered(d.items);
      })
      .catch(() => {});
  }, []);

  const winners = useMemo(() => computeArchetypeWinners(input), [input]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      if (modelFilter !== "all" && it.pricing.billingModel !== modelFilter) return false;
      if (!q) return true;
      return (
        it.name.toLowerCase().includes(q) ||
        it.summary.toLowerCase().includes(q) ||
        it.slug.includes(q) ||
        (it.pricing.ossLicense ?? "").toLowerCase().includes(q) ||
        it.categoryKey.toLowerCase().includes(q)
      );
    });
  }, [modelFilter, query]);

  const ranked = useMemo(() => {
    return filtered
      .map((it) => ({ item: it, est: estimateFeedbackCost(it, input) }))
      .sort((a, b) => {
        const av = a.est.monthlyUsd ?? Number.POSITIVE_INFINITY;
        const bv = b.est.monthlyUsd ?? Number.POSITIVE_INFINITY;
        if (av !== bv) return av - bv;
        return a.item.name.localeCompare(b.item.name);
      });
  }, [filtered, input]);

  function applyPreset(next: FeedbackInput) {
    setInput(next);
    trackEvent("budget_changed", `${next.voters}v`);
  }

  function toggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      trackEvent("compare_added", slug);
      if (prev.length >= 2) return [prev[1], slug];
      return [...prev, slug];
    });
  }

  async function openCompare() {
    if (compareSlugs.length === 0) return;
    trackEvent("compare_opened", compareSlugs.join("-"));
    if (compareSlugs.length === 2) {
      const [a, b] = compareSlugs;
      const { COMPARE_PAIRS } = await import("../data/collections");
      const curated = COMPARE_PAIRS.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
      if (curated) {
        navigate({ to: "/$", params: { _splat: `compare/${curated.slug}` } });
        return;
      }
    }
    navigate({ to: "/$", params: { _splat: "compare" }, search: { tools: compareSlugs.join(",") } });
  }

  const sampleHref = `/api/export/sample?voters=${input.voters}&seats=${input.seats}&portals=${input.portals}&cycle=${input.cycle}`;
  const voterIdx = closestIndex(VOTER_STEPS, input.voters);

  const filterOptions: Array<{ key: BillingModel | "all"; label: string }> = [
    { key: "all", label: msg.filterAll },
    { key: "flat-rate", label: msg.filterFlat },
    { key: "per-seat", label: msg.filterSeat },
    { key: "voter-tiered", label: msg.filterVoter },
    { key: "enterprise-quote", label: msg.filterQuote },
    { key: "self-hosted-oss", label: msg.filterOss },
  ];

  const winnerTitle = (k: string) =>
    k === "flat-rate" ? msg.winnerFlat :
    k === "per-seat" ? msg.winnerSeat :
    k === "voter-tiered" ? msg.winnerVoter : msg.winnerOss;

  return (
    <>
      <section className="rp-hero">
        <div className="rp-wrap">
          <div className="rp-hero-grid">
            <div>
              <div className="rp-eyebrow">{msg.heroEyebrow}</div>
              <h1>{msg.heroTitle}</h1>
              <p className="rp-lead">{msg.heroSubtitle}</p>
              <div className="rp-preset-row">
                <button
                  type="button"
                  className="rp-btn rp-btn-ghost rp-btn-sm"
                  data-selected={input.voters === 100 && input.seats === 2}
                  onClick={() => applyPreset({ voters: 100, seats: 2, portals: 1, cycle: "annual" })}
                >
                  {msg.presetIndie}
                </button>
                <button
                  type="button"
                  className="rp-btn rp-btn-ghost rp-btn-sm"
                  data-selected={input.voters === 500 && input.seats === 5}
                  onClick={() => applyPreset({ voters: 500, seats: 5, portals: 2, cycle: "annual" })}
                >
                  {msg.presetGrowth}
                </button>
                <button
                  type="button"
                  className="rp-btn rp-btn-ghost rp-btn-sm"
                  data-selected={input.voters === 2000 && input.seats === 10}
                  onClick={() => applyPreset({ voters: 2000, seats: 10, portals: 5, cycle: "annual" })}
                >
                  {msg.presetScale}
                </button>
                <Link to="/$" params={{ _splat: "pricing" }} className="rp-btn rp-btn-primary rp-btn-sm">
                  {msg.btnUnlockPro}
                </Link>
              </div>
            </div>

            <div className="rp-console">
              <div className="rp-console-head">
                <h2>{msg.consoleHeading}</h2>
                <div className="rp-cycle-toggle" role="group" aria-label="Billing cycle">
                  <button
                    type="button"
                    data-active={input.cycle === "annual"}
                    onClick={() => setInput((p) => ({ ...p, cycle: "annual" }))}
                  >
                    {msg.cycleAnnual}
                  </button>
                  <button
                    type="button"
                    data-active={input.cycle === "monthly"}
                    onClick={() => setInput((p) => ({ ...p, cycle: "monthly" }))}
                  >
                    {msg.cycleMonthly}
                  </button>
                </div>
              </div>
              <div className="rp-meter">
                <div className="rp-meter-top">
                  <label htmlFor="rp-voters">{msg.labelVoters}</label>
                  <span className="rp-meter-val">{input.voters.toLocaleString("en-US")}</span>
                </div>
                <input
                  id="rp-voters"
                  type="range"
                  className="rp-range"
                  min={0}
                  max={VOTER_STEPS.length - 1}
                  step={1}
                  value={voterIdx}
                  onChange={(e) => setInput((p) => ({ ...p, voters: VOTER_STEPS[Number(e.target.value)] ?? 250 }))}
                />
                <div className="rp-meter-scale"><span>25</span><span>500</span><span>10,000</span></div>
              </div>
              <div className="rp-meter">
                <div className="rp-meter-top">
                  <label htmlFor="rp-seats">{msg.labelSeats}</label>
                  <span className="rp-meter-val">{input.seats}</span>
                </div>
                <input
                  id="rp-seats"
                  type="range"
                  className="rp-range"
                  min={1}
                  max={25}
                  step={1}
                  value={input.seats}
                  onChange={(e) => setInput((p) => ({ ...p, seats: Number(e.target.value) }))}
                />
                <div className="rp-meter-scale"><span>1</span><span>10</span><span>25</span></div>
              </div>
              <div className="rp-meter">
                <div className="rp-meter-top">
                  <label htmlFor="rp-portals">{msg.labelPortals}</label>
                  <span className="rp-meter-val">{input.portals}</span>
                </div>
                <input
                  id="rp-portals"
                  type="range"
                  className="rp-range"
                  min={1}
                  max={10}
                  step={1}
                  value={input.portals}
                  onChange={(e) => setInput((p) => ({ ...p, portals: Number(e.target.value) }))}
                />
                <div className="rp-meter-scale"><span>1</span><span>5</span><span>10</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-section-head">
            <div>
              <h2>{msg.winnersHeading}</h2>
              <p className="rp-section-sub">{msg.winnersSub}</p>
            </div>
            <a href={sampleHref} className="rp-btn rp-btn-ghost rp-btn-sm" onClick={() => trackEvent("sample_download", "home")}>
              {msg.btnDownloadSample}
            </a>
          </div>
          <div className="rp-winners-grid">
            {winners.map((w) =>
              w.item && w.est ? (
                <Link
                  key={w.key}
                  to="/$"
                  params={{ _splat: `tools/${w.item.slug}` }}
                  className="rp-winner-card"
                  data-highlight={w.key === "flat-rate"}
                >
                  <span className="rp-winner-kicker">{winnerTitle(w.key)}</span>
                  <div className="rp-winner-name">
                    <img src={logoPath(w.item.slug)} alt="" width={22} height={22} loading="lazy" />
                    <span>{w.item.name}</span>
                  </div>
                  <div className="rp-winner-price">
                    {w.est.status === "custom" ? "Custom" : `${formatUsd(w.est.monthlyUsd)}${(w.est.monthlyUsd ?? 0) > 0 ? "/mo" : ""}`}
                  </div>
                  <span className="rp-winner-tier">
                    {w.key === "oss" && w.item.pricing.githubStars
                      ? `${w.est.tierName} · ★ ${w.item.pricing.githubStars.toLocaleString("en-US")}`
                      : w.est.tierName}
                  </span>
                </Link>
              ) : null,
            )}
          </div>
        </div>
      </section>

      <section className="rp-section" id="directory">
        <div className="rp-wrap">
          <div className="rp-section-head">
            <div>
              <h2>{msg.cardsHeading}</h2>
              <p className="rp-section-sub">{msg.cardsSub}</p>
            </div>
            <span className="rp-mono" style={{ fontSize: "0.85rem", color: "var(--rp-muted)" }}>
              {filtered.length} / {items.length}
            </span>
          </div>

          <div className="rp-toolbar">
            <div className="rp-filter-row" role="group" aria-label="Filter by billing model">
              {filterOptions.map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  className="rp-btn rp-btn-chip"
                  data-active={modelFilter === opt.key}
                  onClick={() => setModelFilter(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="rp-input rp-input-search"
              aria-label={msg.searchPlaceholder}
              placeholder={msg.searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (e.target.value.length === 3) trackEvent("search_used", e.target.value);
              }}
            />
          </div>

          {ranked.length === 0 ? (
            <div className="rp-panel" style={{ textAlign: "center", padding: "40px 24px" }}>
              <p className="rp-section-sub" style={{ marginBottom: 14 }}>{msg.noResults}</p>
              <button
                type="button"
                className="rp-btn rp-btn-ghost"
                onClick={() => {
                  setModelFilter("all");
                  setQuery("");
                }}
              >
                {msg.resetFilters}
              </button>
            </div>
          ) : (
            <div className="rp-feed">
              {ranked.map(({ item: it, est }) => {
                const selected = compareSlugs.includes(it.slug);
                const isOss = it.pricing.billingModel === "self-hosted-oss";
                return (
                  <article key={it.slug} className="rp-card" data-slug={it.slug}>
                    <Link to="/$" params={{ _splat: `tools/${it.slug}` }} className="rp-card-shot" aria-label={it.name}>
                      <img src={previewPath(it.slug)} alt={`${it.name} website preview`} width={640} height={380} loading="lazy" decoding="async" />
                    </Link>
                    <div className="rp-card-mid">
                      <div className="rp-card-head">
                        <img src={logoPath(it.slug)} alt="" width={24} height={24} loading="lazy" decoding="async" />
                        <h3>
                          <Link to="/$" params={{ _splat: `tools/${it.slug}` }}>{it.name}</Link>
                        </h3>
                        <span className={`rp-badge ${est.status === "free" || isOss ? "rp-badge-free" : est.status === "custom" ? "rp-badge-warn" : ""}`}>
                          {isOss ? (it.pricing.ossLicense ?? "OSS") : categoryLabel(it.categoryKey, locale)}
                        </span>
                      </div>
                      <p className="rp-card-summary">{it.summary}</p>
                      <div className="rp-card-meta">
                        <span className="rp-badge">{modelLabel(it.pricing.billingModel, locale)}</span>
                        <span className="rp-section-sub" style={{ fontSize: "0.82rem" }}>{it.pricing.freeTierSummary}</span>
                      </div>
                    </div>
                    <div className="rp-card-right">
                      <span className="rp-card-price">
                        {est.status === "custom" ? "Custom" : `${formatUsd(est.monthlyUsd)}${(est.monthlyUsd ?? 0) > 0 ? "/mo" : ""}`}
                      </span>
                      <span className="rp-card-tier">{est.tierName}</span>
                      <div className="rp-card-btns">
                        <button
                          type="button"
                          className="rp-btn rp-btn-ghost rp-btn-sm"
                          data-selected={selected}
                          onClick={() => toggleCompare(it.slug)}
                        >
                          {selected ? msg.btnCompared : msg.btnCompare}
                        </button>
                        <Link to="/$" params={{ _splat: `tools/${it.slug}` }} className="rp-btn rp-btn-plum rp-btn-sm">
                          {msg.btnDetails}
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-section-head">
            <div>
              <h2>{msg.matrixHeading}</h2>
              <p className="rp-section-sub">{msg.matrixSub}</p>
            </div>
            <Link to="/$" params={{ _splat: "export" }} className="rp-btn rp-btn-ghost rp-btn-sm">
              {msg.navExport}
            </Link>
          </div>
          <div className="rp-table-wrap">
            <table className="rp-table">
              <thead>
                <tr>
                  <th>{msg.colPlatform}</th>
                  <th>{msg.colModel}</th>
                  <th>{msg.colTier}</th>
                  <th style={{ textAlign: "right" }}>{msg.colMonthly}</th>
                  <th style={{ textAlign: "right" }}>{msg.colAnnual}</th>
                  <th>{msg.colAction}</th>
                </tr>
              </thead>
              <tbody>
                {ranked.map(({ item, est }) => (
                  <tr key={item.slug}>
                    <td data-label={msg.colPlatform}>
                      <Link to="/$" params={{ _splat: `tools/${item.slug}` }} className="rp-table-plat">
                        <img src={logoPath(item.slug)} alt="" width={20} height={20} loading="lazy" decoding="async" />
                        <span>{item.name}</span>
                      </Link>
                    </td>
                    <td data-label={msg.colModel}>{modelLabel(item.pricing.billingModel, locale)}</td>
                    <td data-label={msg.colTier}>{est.tierName}</td>
                    <td data-label={msg.colMonthly} className="rp-num">{formatUsd(est.monthlyUsd)}</td>
                    <td data-label={msg.colAnnual} className="rp-num">{formatUsd(est.annualUsd)}</td>
                    <td data-label={msg.colAction}>
                      <Link to="/$" params={{ _splat: `tools/${item.slug}` }}>{msg.btnDetails}</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {discovered.length > 0 && (
        <section className="rp-section">
          <div className="rp-wrap">
            <div className="rp-section-head">
              <div>
                <h2>{msg.ossSectionHeading}</h2>
                <p className="rp-section-sub">{msg.ossSectionSub}</p>
              </div>
            </div>
            <div className="rp-oss-grid">
              {discovered.slice(0, 9).map((repo) => (
                <div key={repo.slug} className="rp-oss-item">
                  <h3>
                    <a href={repo.website} target="_blank" rel="noopener noreferrer">{repo.name}</a>
                  </h3>
                  <p className="rp-card-summary">{repo.topic}</p>
                  <div className="rp-oss-meta">
                    <span>★ {repo.stars.toLocaleString("en-US")}</span>
                    <span>{repo.sourceUpdatedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {compareSlugs.length > 0 && (
        <div className="rp-compare-tray" role="region" aria-label="Selected comparisons">
          <span>{msg.compareBarLabel}: {compareSlugs.join(" vs ")}</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button type="button" className="rp-compare-clear" onClick={() => setCompareSlugs([])}>
              {msg.compareBarClear}
            </button>
            <button type="button" className="rp-btn rp-btn-primary rp-btn-sm" onClick={openCompare}>
              {`${msg.btnCompare} (${compareSlugs.length})`}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
