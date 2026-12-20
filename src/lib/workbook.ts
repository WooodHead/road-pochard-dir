import { commercialPricedItems, ossItems, type FeedbackInput, type FeedbackItem, type FeedbackTier } from "./catalog";
import { buildXlsxBytes, type Cell, type Sheet } from "./xlsx";

const s = (v: string | number | null | undefined): Cell => ({ v: v === null || v === undefined ? "" : v });
const f = (formula: string): Cell => ({ f: formula });

function col(idx: number): string {
  let n = idx + 1;
  let out = "";
  while (n > 0) {
    const r = (n - 1) % 26;
    out = String.fromCharCode(65 + r) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function tierSnippet(r: number, baseCol: number): { cond: string; cost: string } {
  const cAnn = col(baseCol + 1);
  const cMo = col(baseCol + 2);
  const cPerSeat = col(baseCol + 3);
  const cIncSeats = col(baseCol + 4);
  const cExtraSeat = col(baseCol + 5);
  const cMaxVoters = col(baseCol + 6);
  const cMaxSeats = col(baseCol + 7);
  const cMaxPortals = col(baseCol + 8);
  const cOvVoters = col(baseCol + 9);

  // Calculator!B4=voters, B5=seats, B6=portals, B7=cycle
  const voters = "Calculator!$B$4";
  const seats = "Calculator!$B$5";
  const portals = "Calculator!$B$6";
  const cyc = "Calculator!$B$7";

  const cond = `AND(${cAnn}${r}<>"",OR(${cMaxSeats}${r}=0,${cExtraSeat}${r}>0,${seats}<=${cMaxSeats}${r}),OR(${cMaxPortals}${r}=0,${portals}<=${cMaxPortals}${r}),OR(${cMaxVoters}${r}=0,${cOvVoters}${r}>0,${voters}<=${cMaxVoters}${r}))`;
  const base = `IF(${cyc}="annual",${cAnn}${r},${cMo}${r})`;
  const seatCost = `IF(${cPerSeat}${r}=1,${base}*MAX(1,${seats}),${base})`;
  const extraSeat = `IF(AND(${cPerSeat}${r}=0,${cExtraSeat}${r}>0,${seats}>${cIncSeats}${r}),(${seats}-${cIncSeats}${r})*${cExtraSeat}${r},0)`;
  const voterOv = `IF(AND(${cOvVoters}${r}>0,${voters}>${cMaxVoters}${r}),ROUNDUP((${voters}-${cMaxVoters}${r})/100,0)*${cOvVoters}${r},0)`;
  const cost = `ROUND(${seatCost}+${extraSeat}+${voterOv},2)`;
  return { cond, cost };
}

function encodeTier(t?: FeedbackTier): Cell[] {
  if (!t) return [s(""), s(""), s(""), s(0), s(0), s(0), s(0), s(0), s(0), s(0)];
  return [
    s(t.name),
    s(t.annualMonthly),
    s(t.monthly),
    s(t.perSeat ? 1 : 0),
    s(t.includedSeats ?? 0),
    s(t.extraSeatMonthly ?? 0),
    s(t.maxVoters ?? 0),
    s(t.maxSeats ?? 0),
    s(t.maxPortals ?? 0),
    s(t.overagePer100Voters ?? 0),
  ];
}

export interface WorkbookOptions extends FeedbackInput {
  sampleOnly: boolean;
}

export function buildFeedbackWorkbook(opts: WorkbookOptions): Uint8Array {
  const commRows: FeedbackItem[] = opts.sampleOnly ? commercialPricedItems.slice(0, 10) : commercialPricedItems;
  const ossRows: FeedbackItem[] = opts.sampleOnly ? ossItems.slice(0, 6) : ossItems;
  const maxTiers = 5;

  const tierHeaders: string[] = [];
  for (let i = 1; i <= maxTiers; i++) {
    tierHeaders.push(`T${i} Name`, `T${i} Ann$/mo`, `T${i} Mo$/mo`, `T${i} PerSeat`, `T${i} IncSeats`, `T${i} ExtraSeat$`, `T${i} MaxVoters`, `T${i} MaxSeats`, `T${i} MaxPortals`, `T${i} Ov100V`);
  }

  const commData: Cell[][] = [[
    s("Slug"), s("Platform"), s("Category"), s("Billing Model"),
    s("Est Monthly USD"), s("Est Annual USD"), s("Active Tier"),
    s("Pricing URL"), ...tierHeaders.map(s),
  ]];

  for (let i = 0; i < commRows.length; i++) {
    const it = commRows[i];
    const r = i + 2;
    const tiers = it.pricing.tiers ?? [];
    let costExpr = '"Custom"';
    let nameExpr = '"Custom"';
    for (let ti = Math.min(tiers.length, maxTiers) - 1; ti >= 0; ti--) {
      const bc = 8 + ti * 10;
      const snip = tierSnippet(r, bc);
      costExpr = `IF(${snip.cond},${snip.cost},${costExpr})`;
      nameExpr = `IF(${snip.cond},${col(bc)}${r},${nameExpr})`;
    }
    const cells: Cell[] = [];
    for (let ti = 0; ti < maxTiers; ti++) cells.push(...encodeTier(tiers[ti]));
    commData.push([
      s(it.slug), s(it.name), s(it.categoryKey), s(it.pricing.billingModel),
      f(costExpr), f(`IF(ISNUMBER(E${r}),ROUND(E${r}*12,2),"Custom")`), f(nameExpr),
      s(it.pricing.pricingUrl), ...cells,
    ]);
  }
  const lastComm = commRows.length + 1;

  const calcRows: Cell[][] = [
    [s("RoadPochard — Feedback & Roadmap Cost Calculator (2026)"), s("")],
    [s("Edit Column B inputs to recalculate all sheets automatically."), s("")],
    [s("Parameter"), s("Value")],
    [s("Tracked Voters / End-Users"), s(opts.voters)],
    [s("Admin / Maker Seats"), s(opts.seats)],
    [s("Feedback Portals / Boards"), s(opts.portals)],
    [s("Billing Cycle (annual or monthly)"), s(opts.cycle)],
    [s(""), s("")],
    [s("Snapshot Metric"), s("Calculated")],
    [s("Commercial Platforms Evaluated"), f(`COUNTA('Commercial Tiers'!B2:B${lastComm})`)],
    [s("Self-Serve Priced Matches"), f(`COUNT('Commercial Tiers'!E2:E${lastComm})`)],
    [s("Free Tier Matches ($0)"), f(`COUNTIF('Commercial Tiers'!E2:E${lastComm},0)`)],
    [s("Custom / Over-Cap Matches"), f(`COUNTIF('Commercial Tiers'!E2:E${lastComm},"Custom")`)],
    [s("Lowest Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastComm})>0,MIN('Commercial Tiers'!E2:E${lastComm}),0)`)],
    [s("Average Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastComm})>0,ROUND(AVERAGE('Commercial Tiers'!E2:E${lastComm}),2),0)`)],
    [s("Highest Self-Serve Monthly (USD)"), f(`IF(COUNT('Commercial Tiers'!E2:E${lastComm})>0,MAX('Commercial Tiers'!E2:E${lastComm}),0)`)],
    [s("Open-Source Self-Hosted Options"), f(`COUNTA('Open-Source Self-Hosted'!B2:B${ossRows.length + 1})`)],
    [s("Disclaimer"), s("Public list-price estimates only; verify enterprise contracts directly with vendors.")],
  ];

  const ossData: Cell[][] = [["Slug", "Platform", "Category", "License", "GitHub Stars", "Website", "Repo URL", "Note"].map(s)];
  for (const it of ossRows) {
    ossData.push([s(it.slug), s(it.name), s(it.categoryKey), s(it.pricing.ossLicense || "OSS"), s(it.pricing.githubStars ?? 0), s(it.website), s(it.pricing.pricingUrl), s(it.pricing.note)]);
  }

  const summaryRows: Cell[][] = [
    [s("RoadPochard — Feedback Board Procurement Workbook"), s(opts.sampleOnly ? "Free 10-Platform Sample" : "Pro Full Edition ($12)")],
    [s("Verified Date"), s("2026-12-20")],
    [s("Website"), s("https://roadpochard.windseed.app")],
    [s(""), s("")],
    [s("Metric"), s("Value")],
    [s("Edition Commercial Rows"), f(`COUNTA('Commercial Tiers'!B2:B${lastComm})`)],
    [s("Edition Open-Source Rows"), f(`COUNTA('Open-Source Self-Hosted'!B2:B${ossRows.length + 1})`)],
    [s("Tracked Voters Input"), f("Calculator!B4")],
    [s("Admin Seats Input"), f("Calculator!B5")],
    [s("Portals Input"), f("Calculator!B6")],
    [s("Billing Cycle"), f("Calculator!B7")],
    [s("Self-Serve Priced Matches"), f("Calculator!B11")],
    [s("Custom / Over-Cap Matches"), f("Calculator!B13")],
    [s("Average Self-Serve Monthly (USD)"), f("Calculator!B15")],
    [s("Note"), s(opts.sampleOnly ? "Upgrade to Pro ($12 one-time) at https://roadpochard.windseed.app/pricing for all verified rows." : "Full dataset included. Adjust Calculator inputs to model growth spikes.")],
  ];

  const rubricRows: Cell[][] = [
    ["Evaluation Criterion", "Weight", "Vendor A (1-5)", "Vendor B (1-5)", "Vendor A Score", "Vendor B Score", "Procurement Question"].map(s),
    [s("Pricing predictability at scale"), s(25), s(4), s(3), f("B2*C2/5"), f("B2*D2/5"), s("Flat-rate vs tracked-voter or per-seat cliff when active users double?")],
    [s("Feedback capture & integrations"), s(20), s(4), s(4), f("B3*C3/5"), f("B3*D3/5"), s("Slack, Intercom, Zendesk, Linear, Jira, and browser widget support?")],
    [s("Roadmaps & prioritization"), s(15), s(4), s(4), f("B4*C4/5"), f("B4*D4/5"), s("Public/private roadmaps, RICE/ICE scoring, and custom statuses?")],
    [s("Changelogs & notifications"), s(15), s(4), s(3), f("B5*C5/5"), f("B5*D5/5"), s("In-app widget, email digests, and auto-closing feedback requests?")],
    [s("Privacy, SSO & white-label"), s(15), s(3), s(4), f("B6*C6/5"), f("B6*D6/5"), s("Custom domain, JWT/SAML SSO, private boards, and branding removal?")],
    [s("Data export & portability"), s(10), s(4), s(4), f("B7*C7/5"), f("B7*D7/5"), s("Full CSV/API export of posts, votes, and comments without lock-in?")],
    [s("Total Weighted Score"), f("SUM(B2:B7)"), s(""), s(""), f("SUM(E2:E7)"), f("SUM(F2:F7)"), s("Compare score vs annual TCO on Commercial Tiers tab.")],
  ];

  const sheets: Sheet[] = [
    { name: "Summary", rows: summaryRows, widths: [34, 46] },
    { name: "Calculator", rows: calcRows, widths: [34, 24] },
    { name: "Commercial Tiers", rows: commData, widths: [16, 22, 18, 16, 16, 16, 18, 36, ...tierHeaders.map(() => 13)] },
    { name: "Open-Source Self-Hosted", rows: ossData, widths: [18, 22, 18, 16, 14, 34, 40, 46] },
    { name: "Procurement Rubric", rows: rubricRows, widths: [34, 10, 14, 14, 14, 14, 48] },
  ];
  return buildXlsxBytes(sheets);
}
