import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { DEFAULT_INPUT } from "../lib/catalog";
import type { Messages } from "../lib/i18n/en";
import { createWindseedAccountHook } from "../lib/shared-kit/directory-account-client";
import { trackEvent } from "../lib/telemetry";

export const useRoadPochardAccount = createWindseedAccountHook("road-pochard-dir", "https://roadpochard.windseed.app");

export function PricingPage({ msg }: { msg: Messages }) {
  const { account, startCheckout, startGoogleSignIn } = useRoadPochardAccount();
  const [busy, setBusy] = useState<"pro" | "featured" | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    trackEvent("pricing_view");
  }, []);

  async function buy(plan: "pro" | "featured") {
    setBusy(plan);
    setErr("");
    trackEvent("checkout_started", plan);
    const res = await startCheckout(plan);
    if (!res.ok) {
      setErr(res.error ?? "Unable to start checkout.");
      setBusy(null);
    }
  }

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navPricing}</div>
          <h1>{msg.pricingTitle}</h1>
          <p className="rp-lead">{msg.pricingSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          {err && <div className="rp-notice" style={{ marginBottom: 20 }}>{err}</div>}
          <div className="rp-pricing-grid">
            <div className="rp-price-card rp-price-card-featured">
              <h2>{msg.proCardTitle}</h2>
              <div className="rp-price-big">{msg.proCardPrice}</div>
              <p className="rp-mono" style={{ fontSize: "0.8rem", color: "var(--rp-muted)" }}>{msg.proCardCadence}</p>
              <p className="rp-section-sub">{msg.proCardDesc}</p>
              {account.active ? (
                <a href="/api/export/workbook" className="rp-btn rp-btn-plum">{msg.statusUnlocked}</a>
              ) : (
                <button type="button" className="rp-btn rp-btn-primary" disabled={busy !== null} onClick={() => buy("pro")}>
                  {busy === "pro" ? "Opening checkout..." : msg.proCardCta}
                </button>
              )}
              <button type="button" className="rp-btn rp-btn-ghost rp-btn-sm" onClick={() => startGoogleSignIn()}>
                {msg.restoreLink}
              </button>
            </div>
            <div className="rp-price-card">
              <h2>{msg.featuredCardTitle}</h2>
              <div className="rp-price-big">{msg.featuredCardPrice}</div>
              <p className="rp-mono" style={{ fontSize: "0.8rem", color: "var(--rp-muted)" }}>{msg.featuredCardCadence}</p>
              <p className="rp-section-sub">{msg.featuredCardDesc}</p>
              <button type="button" className="rp-btn rp-btn-plum" disabled={busy !== null} onClick={() => buy("featured")}>
                {busy === "featured" ? "Opening checkout..." : msg.featuredCardCta}
              </button>
              <Link to="/$" params={{ _splat: "submit" }} className="rp-btn rp-btn-ghost rp-btn-sm">
                {msg.navSubmit}
              </Link>
            </div>
          </div>
          <div className="rp-panel" style={{ marginTop: 24, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
            <div>
              <h2 style={{ fontSize: "1.1rem", marginBottom: 4 }}>{msg.sampleTitle}</h2>
              <p className="rp-section-sub">{msg.sampleDesc}</p>
            </div>
            <a href="/api/export/sample" className="rp-btn rp-btn-ghost">{msg.btnDownloadSample}</a>
          </div>
        </div>
      </section>
    </>
  );
}

export function ExportPage({ msg }: { msg: Messages }) {
  const { account, startGoogleSignIn } = useRoadPochardAccount();
  const [voters, setVoters] = useState(DEFAULT_INPUT.voters);
  const [seats, setSeats] = useState(DEFAULT_INPUT.seats);
  const [portals, setPortals] = useState(DEFAULT_INPUT.portals);
  const [cycle, setCycle] = useState<"annual" | "monthly">("annual");
  const [label, setLabel] = useState("Q1 Feedback Budget");
  const [presets, setPresets] = useState<Array<{ id: string; label: string; voters: number; seats: number; portals: number; billing_cycle: string }>>([]);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/presets", { credentials: "include" })
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: typeof presets }>) : null))
      .then((d) => { if (d?.items) setPresets(d.items); })
      .catch(() => {});
  }, [account.loggedIn]);

  const qs = `voters=${voters}&seats=${seats}&portals=${portals}&cycle=${cycle}`;

  async function savePreset(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/presets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ label, voters, seats, portals, cycle, slugs: ["canny", "frill", "featurebase"] }),
    });
    if (res.ok) {
      setNote("Saved scenario.");
      trackEvent("budget_saved");
      const list = (await fetch("/api/presets", { credentials: "include" }).then((r) => r.json())) as { items?: typeof presets };
      if (list.items) setPresets(list.items);
    } else {
      setNote("Sign in and unlock Pro ($12) to save cloud scenarios.");
    }
  }

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navExport}</div>
          <h1>{msg.exportTitle}</h1>
          <p className="rp-lead">{msg.exportSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-panel" style={{ marginBottom: 24 }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 16 }}>
              <div className="rp-field">
                <label htmlFor="ex-voters">{msg.labelVoters}</label>
                <input id="ex-voters" type="number" min={10} max={50000} className="rp-input" value={voters} onChange={(e) => setVoters(Number(e.target.value) || 250)} />
              </div>
              <div className="rp-field">
                <label htmlFor="ex-seats">{msg.labelSeats}</label>
                <input id="ex-seats" type="number" min={1} max={200} className="rp-input" value={seats} onChange={(e) => setSeats(Number(e.target.value) || 3)} />
              </div>
              <div className="rp-field">
                <label htmlFor="ex-portals">{msg.labelPortals}</label>
                <input id="ex-portals" type="number" min={1} max={100} className="rp-input" value={portals} onChange={(e) => setPortals(Number(e.target.value) || 1)} />
              </div>
              <div className="rp-field">
                <label htmlFor="ex-cycle">Billing cycle</label>
                <select id="ex-cycle" aria-label="Billing cycle" className="rp-select rp-select-square" value={cycle} onChange={(e) => setCycle(e.target.value === "monthly" ? "monthly" : "annual")}>
                  <option value="annual">{msg.cycleAnnual}</option>
                  <option value="monthly">{msg.cycleMonthly}</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginTop: 20 }}>
              <a href={`/api/export/sample?${qs}`} className="rp-btn rp-btn-ghost">{msg.btnDownloadSample}</a>
              {account.active ? (
                <a href={`/api/export/workbook?${qs}`} className="rp-btn rp-btn-primary">Download Full Workbook</a>
              ) : (
                <Link to="/$" params={{ _splat: "pricing" }} className="rp-btn rp-btn-primary">{msg.btnUnlockPro}</Link>
              )}
            </div>
          </div>

          <div className="rp-panel">
            <h2 style={{ fontSize: "1.12rem", marginBottom: 12 }}>Cloud Saved Scenarios</h2>
            {!account.loggedIn ? (
              <button type="button" className="rp-btn rp-btn-ghost" onClick={() => startGoogleSignIn()}>{msg.signInGoogle}</button>
            ) : (
              <form className="rp-form-grid" onSubmit={savePreset} style={{ maxWidth: 460 }}>
                <div className="rp-field">
                  <label htmlFor="pre-lbl">Scenario name</label>
                  <input id="pre-lbl" className="rp-input" value={label} onChange={(e) => setLabel(e.target.value)} required />
                </div>
                <button type="submit" className="rp-btn rp-btn-plum rp-btn-sm">Save scenario</button>
                {note && <p className="rp-section-sub">{note}</p>}
              </form>
            )}
            {presets.length > 0 && (
              <ul style={{ marginTop: 14, paddingLeft: 20 }}>
                {presets.map((p) => (
                  <li key={p.id}>{p.label} — {p.voters} voters, {p.seats} seats, {p.portals} portals ({p.billing_cycle})</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function SubmitPage({ msg }: { msg: Messages }) {
  const { account, startGoogleSignIn, startCheckout } = useRoadPochardAccount();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [topic, setTopic] = useState("Feedback Boards");
  const [summary, setSummary] = useState("");
  const [offer, setOffer] = useState("");
  const [tier, setTier] = useState<"standard" | "featured">("standard");
  const [status, setStatus] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("");
    const res = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, website, topic, summary, offer, tier }),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; id?: string; error?: string };
    if (!res.ok || !data.id) {
      setStatus(data.error ?? "Submission failed.");
      return;
    }
    trackEvent("vendor_submitted", tier);
    if (tier === "featured") {
      await startCheckout("featured", data.id);
    } else {
      setStatus("Submitted for review.");
      setName("");
      setWebsite("");
      setSummary("");
      setOffer("");
    }
  }

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navSubmit}</div>
          <h1>{msg.submitTitle}</h1>
          <p className="rp-lead">{msg.submitSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-panel" style={{ maxWidth: 640 }}>
            {!account.loggedIn ? (
              <div style={{ display: "grid", gap: 14 }}>
                <p className="rp-section-sub">{msg.submitSignInHint}</p>
                <button type="button" className="rp-btn rp-btn-primary" style={{ justifySelf: "start" }} onClick={() => startGoogleSignIn()}>
                  {msg.signInGoogle}
                </button>
              </div>
            ) : (
              <form className="rp-form-grid" onSubmit={onSubmit}>
                <div className="rp-field"><label htmlFor="sb-name">{msg.submitName}</label><input id="sb-name" className="rp-input" required value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div className="rp-field"><label htmlFor="sb-url">{msg.submitUrl}</label><input id="sb-url" type="url" placeholder="https://" className="rp-input" required value={website} onChange={(e) => setWebsite(e.target.value)} /></div>
                <div className="rp-field">
                  <label htmlFor="sb-topic">{msg.submitTopic}</label>
                  <select id="sb-topic" className="rp-select rp-select-square" value={topic} onChange={(e) => setTopic(e.target.value)}>
                    <option value="Feedback Boards">Feedback Boards</option>
                    <option value="Product Roadmaps">Product Roadmaps</option>
                    <option value="Changelogs & Releases">Changelogs &amp; Releases</option>
                    <option value="Bug & Visual Widgets">Bug &amp; Visual Widgets</option>
                    <option value="Open-Source Self-Hosted">Open-Source Self-Hosted</option>
                  </select>
                </div>
                <div className="rp-field"><label htmlFor="sb-sum">{msg.submitSummary}</label><textarea id="sb-sum" className="rp-textarea" minLength={10} required value={summary} onChange={(e) => setSummary(e.target.value)} /></div>
                <div className="rp-field"><label htmlFor="sb-offer">{msg.submitOffer}</label><input id="sb-offer" className="rp-input" value={offer} onChange={(e) => setOffer(e.target.value)} /></div>
                <div className="rp-field">
                  <label htmlFor="sb-tier">Review speed</label>
                  <select id="sb-tier" className="rp-select rp-select-square" value={tier} onChange={(e) => setTier(e.target.value === "featured" ? "featured" : "standard")}>
                    <option value="standard">Standard review (Free)</option>
                    <option value="featured">Priority review ($29 one-time)</option>
                  </select>
                </div>
                {status && <div className="rp-notice">{status}</div>}
                <button type="submit" className="rp-btn rp-btn-primary">{msg.submitBtn}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function AccountPage({ msg }: { msg: Messages }) {
  const { account, startGoogleSignIn, signOut } = useRoadPochardAccount();
  const [subs, setSubs] = useState<Array<{ id: string; name: string; website: string; tier: string; status: string }>>([]);

  useEffect(() => {
    if (!account.loggedIn) return;
    fetch("/api/submissions", { credentials: "include" })
      .then((r) => (r.ok ? (r.json() as Promise<{ items?: typeof subs }>) : null))
      .then((d) => { if (d?.items) setSubs(d.items); })
      .catch(() => {});
  }, [account.loggedIn]);

  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {msg.navAccount}</div>
          <h1>{msg.accountTitle}</h1>
          <p className="rp-lead">{msg.accountSub}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-panel" style={{ maxWidth: 640, display: "grid", gap: 16 }}>
            {account.loading ? (
              <p className="rp-section-sub">Loading...</p>
            ) : !account.loggedIn ? (
              <button type="button" className="rp-btn rp-btn-primary" style={{ justifySelf: "start" }} onClick={() => startGoogleSignIn()}>
                {msg.signInGoogle}
              </button>
            ) : (
              <>
                <div className="rp-kv-list">
                  <div className="rp-kv-row"><span>Email</span><span>{account.email}</span></div>
                  <div className="rp-kv-row"><span>Status</span><span className={`rp-badge ${account.active ? "rp-badge-free" : ""}`}>{account.active ? msg.statusUnlocked : msg.statusFree}</span></div>
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                  {account.active ? (
                    <a href="/api/export/workbook" className="rp-btn rp-btn-primary">Download Full Workbook</a>
                  ) : (
                    <Link to="/$" params={{ _splat: "pricing" }} className="rp-btn rp-btn-primary">{msg.btnUnlockPro}</Link>
                  )}
                  <button type="button" className="rp-btn rp-btn-ghost" onClick={signOut}>{msg.signOut}</button>
                </div>
                {subs.length > 0 && (
                  <div style={{ marginTop: 12 }}>
                    <h2 style={{ fontSize: "1.05rem", marginBottom: 8 }}>Your submissions</h2>
                    <ul style={{ margin: 0, paddingLeft: 20 }}>
                      {subs.map((s) => <li key={s.id}>{s.name} ({s.tier}) — {s.status}</li>)}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export function LegalPage({ msg, kind }: { msg: Messages; kind: "privacy" | "terms" | "refund" | "media-credits" }) {
  const title =
    kind === "privacy" ? msg.footerPrivacy :
    kind === "terms" ? msg.footerTerms :
    kind === "refund" ? msg.footerRefund : msg.footerCredits;
  const body =
    kind === "privacy" ? msg.privacyBody :
    kind === "terms" ? msg.termsBody :
    kind === "refund" ? msg.refundBody : msg.creditsBody;
  return (
    <>
      <section className="rp-page-head">
        <div className="rp-wrap">
          <div className="rp-crumb"><Link to="/">{msg.navDirectory}</Link> / {title}</div>
          <h1>{title}</h1>
          <p className="rp-mono" style={{ fontSize: "0.82rem", color: "var(--rp-muted)" }}>{msg.legalUpdated}</p>
        </div>
      </section>
      <section className="rp-section">
        <div className="rp-wrap">
          <div className="rp-prose"><p>{body}</p></div>
        </div>
      </section>
    </>
  );
}
