import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const mode = process.argv[2] || "verify";
const runner = fileURLToPath(new URL("../../directory-sites-docs/shared/site-verify-runner.mjs", import.meta.url));
const pw = fileURLToPath(new URL("../node_modules/playwright-core", import.meta.url));
const origin = process.env.SITE_ORIGIN || "https://roadpochard.windseed.app";

const opts =
  mode === "integration"
    ? ["--search-term", "Canny", "--card-selector", "article.rp-card", "--compare-btn", "Compare", "--compare-bar", "Compare (2)", "--extra-route", "/tools/canny", "--notfound-link", "Return to directory", "--playwright-path", pw]
    : ["--product-id", "road-pochard-dir", "--brand", "RoadPochard", "--routes", "/,/zh,/ja,/de,/compare,/compare/canny-vs-frill,/budget,/budget/250-voters-canny-vs-featurebase,/guides,/guides/feedback-board-pricing-models-2026,/pricing,/export,/submit,/account,/privacy,/terms,/refund,/media-credits,/tools/canny,/tools/frill,/tools/featurebase,/tools/sleekplan"];

const result = spawnSync(process.execPath, [runner, mode, "--origin", origin, ...opts, ...process.argv.slice(3)], { stdio: "inherit" });
process.exit(result.status ?? 1);
