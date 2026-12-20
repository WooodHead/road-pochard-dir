import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";
import { commercialPricedItems, computeArchetypeWinners, estimateFeedbackCost, items, itemsBySlug, ossItems } from "../src/lib/catalog";

test("catalog counts and assets meet quality bar", () => {
  assert.ok(items.length >= 150, `Expected >= 150 items, got ${items.length}`);
  assert.ok(commercialPricedItems.length >= 25, `Expected >= 25 commercial USD, got ${commercialPricedItems.length}`);
  assert.ok(ossItems.length >= 14, `Expected >= 14 OSS, got ${ossItems.length}`);

  const slugs = new Set<string>();
  for (const it of items) {
    assert.ok(!slugs.has(it.slug), `Duplicate slug: ${it.slug}`);
    slugs.add(it.slug);
    assert.ok(!/&(amp|quot|lt|gt|#\d+);/.test(it.summary), `Unescaped HTML entity in ${it.slug}`);
    const logo = path.join("public/media/items/logos", `${it.slug}.png`);
    const prev = path.join("public/media/items/previews", `${it.slug}.jpg`);
    assert.ok(fs.existsSync(logo), `Missing logo for ${it.slug}`);
    assert.ok(fs.existsSync(prev), `Missing preview for ${it.slug}`);
  }
});

test("collections reference only existing catalog slugs", () => {
  for (const p of COMPARE_PAIRS) {
    assert.ok(itemsBySlug[p.a], `Missing compare slug a: ${p.a}`);
    assert.ok(itemsBySlug[p.b], `Missing compare slug b: ${p.b}`);
  }
  for (const s of BUDGET_SCENARIOS) {
    assert.ok(itemsBySlug[s.a], `Missing scenario slug a: ${s.a}`);
    assert.ok(itemsBySlug[s.b], `Missing scenario slug b: ${s.b}`);
  }
  assert.equal(GUIDES.length, 4);
});

test("pricing formulas handle Convas overage, FeatureOS extra seats, and winners strip", () => {
  const convas = itemsBySlug.convas;
  const c100 = estimateFeedbackCost(convas, { voters: 100, seats: 3, portals: 1, cycle: "annual" });
  const c350 = estimateFeedbackCost(convas, { voters: 350, seats: 3, portals: 1, cycle: "annual" });
  assert.equal(c100.monthlyUsd, 15);
  assert.equal(c350.monthlyUsd, 60); // 15 + ceil(250/100)*15 = 15 + 45 = 60

  const featureos = itemsBySlug.hellonext;
  const f7 = estimateFeedbackCost(featureos, { voters: 250, seats: 7, portals: 2, cycle: "annual" });
  assert.equal(f7.monthlyUsd, 80); // 50 + (7-5)*15 = 80

  const winners = computeArchetypeWinners({ voters: 250, seats: 3, portals: 1, cycle: "annual" });
  assert.equal(winners.length, 4);
  for (const w of winners) {
    assert.ok(w.item && w.est, `Missing winner for ${w.key}`);
  }
});
