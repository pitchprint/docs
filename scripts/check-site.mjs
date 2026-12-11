// Check the LIVE docs site: do its pages load, and do their assets load too?
//
// WHY THIS EXISTS, AND WHY IT IS NOT A UNIT TEST
//
// On 23 October Mintlify emailed to say docs assets were failing on
// pitchprint.com. The CloudFront distribution had no behaviour for
// `/_mintlify/*`, so every stylesheet, script and font fell through to the S3
// marketing origin and errored. Pages rendered as raw unstyled HTML for about
// six weeks.
//
// Every test in `npm test` passed on every one of those days, and could not
// have done otherwise: the fault was in a CDN routing table, not in this
// repository. No unit test reaches that. What reaches it is asking the real
// site the question a browser asks — fetch a page, read which assets it says
// it needs, then fetch those too.
//
//   node scripts/check-site.mjs                 the default page set
//   node scripts/check-site.mjs --all           every page in docs.json
//   node scripts/check-site.mjs --base https://staging.example.com
//   node scripts/check-site.mjs --json          machine-readable
//
// Exit codes: 0 healthy, 1 something is broken, 2 could not reach the site
// (deliberately distinct — the checker's own network failing is not an outage).

import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join } from "node:path";
import { judgePage, judgeAsset, judgeRootCoverage } from "./site-assets.mjs";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = join(scriptDir, "..");

const argVal = (f) => {
  const i = process.argv.indexOf(f);
  return i !== -1 ? process.argv[i + 1] : null;
};

const BASE = (
  argVal("--base") ||
  process.env.SITE_BASE ||
  "https://pitchprint.com"
).replace(/\/+$/, "");
const JSON_OUT = process.argv.includes("--json");
const ALL = process.argv.includes("--all");
const TIMEOUT = Number(argVal("--timeout") || 20000);

// A browser asks for HTML. Without this the site returns text/markdown, which
// carries no asset references at all.
const PAGE_HEADERS = {
  accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "user-agent": "pitchprint-docs-health-check",
};

/** Enough pages to cover each routing prefix without hammering the site. */
export const DEFAULT_PAGES = [
  "/docs",
  "/docs/documentation/quickstart",
  "/docs/tutorial/canvas-adjuster-module",
  "/blog/releases/2026",
];

/** Pages listed in docs.json navigation, as site paths. */
export async function pagesFromDocsJson() {
  const p = join(rootDir, "docs.json");
  if (!existsSync(p)) return [];
  const doc = JSON.parse(await readFile(p, "utf8"));
  const out = new Set();
  const walk = (node, inPages = false) => {
    if (typeof node === "string") {
      if (inPages) out.add("/" + node.replace(/^\/+/, ""));
      return;
    }
    if (Array.isArray(node)) return node.forEach((n) => walk(n, inPages));
    if (node && typeof node === "object") {
      for (const [k, v] of Object.entries(node)) walk(v, k === "pages");
    }
  };
  walk(doc.navigation);
  return [...out];
}

/**
 * One request.
 *
 * The response body is ALWAYS consumed or cancelled. Node's fetch holds the
 * connection open until it is, and the first live run proved what happens
 * otherwise: 39 asset GETs whose bodies were never read exhausted the
 * connection pool, the first timed out after 20s and every one after it failed
 * instantly — reporting a perfectly healthy site as entirely broken.
 */
async function probe(url, { headers = {}, method = "GET", read = false } = {}) {
  try {
    const res = await fetch(url, {
      method,
      headers,
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const out = {
      url,
      status: res.status,
      type: (res.headers.get("content-type") || "").split(";")[0].trim(),
      server: res.headers.get("server") || "",
      text: "",
    };
    if (read && res.ok) out.text = await res.text();
    else await res.body?.cancel().catch(() => {});
    return out;
  } catch (err) {
    return {
      url,
      status: 0,
      type: "",
      server: "",
      text: "",
      error: err.message,
    };
  }
}

/**
 * An asset only needs its status, so ask for headers alone. Falls back to GET
 * where a CDN refuses HEAD, and retries once on a connection-level failure so
 * a single blip does not wake anyone at 03:00.
 */
async function probeAsset(url, headers) {
  let r = await probe(url, { headers, method: "HEAD" });
  if (r.status === 405 || r.status === 501) r = await probe(url, { headers });
  if (r.status === 0) r = await probe(url, { headers });
  return r;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const pages = ALL ? await pagesFromDocsJson() : DEFAULT_PAGES;
  if (!pages.length) {
    console.error("No pages to check.");
    process.exit(2);
  }

  const report = {
    base: BASE,
    checkedAt: new Date().toISOString(),
    pages: [],
    assets: [],
  };
  const problems = [];

  // Reachability first, so the checker's own network trouble is never reported
  // as the site being down.
  const reach = await probe(BASE + pages[0], {
    headers: PAGE_HEADERS,
    read: true,
  });
  if (reach.status === 0) {
    console.error(`Cannot reach ${BASE}: ${reach.error}`);
    console.error("Treating this as the checker's network, not an outage.");
    process.exit(2);
  }

  const assetUrls = new Map();

  for (const path of pages) {
    const url = BASE + path;
    const r =
      path === pages[0]
        ? reach
        : await probe(url, { headers: PAGE_HEADERS, read: true });
    const html = r.status === 200 && /html/i.test(r.type) ? r.text : "";
    const verdict = judgePage({
      path,
      status: r.status,
      type: r.type,
      html,
      url,
    });

    problems.push(...verdict.problems);
    report.pages.push({
      path,
      status: r.status,
      type: r.type,
      ok: verdict.ok,
      stylesheets: verdict.stylesheets,
      scripts: verdict.scripts,
      assets: verdict.assets.length,
    });
    for (const a of verdict.assets)
      if (!assetUrls.has(a.url)) assetUrls.set(a.url, a.kind);
  }

  for (const [url, kind] of assetUrls) {
    const r = await probeAsset(url, {
      "user-agent": PAGE_HEADERS["user-agent"],
    });
    report.assets.push({
      url,
      kind,
      status: r.status,
      type: r.type,
      server: r.server,
    });
    const problem = judgeAsset({
      url,
      kind,
      status: r.status,
      server: r.server,
      error: r.error,
    });
    if (problem) problems.push(problem);
  }

  problems.push(...judgeRootCoverage(assetUrls.keys()));

  report.problems = problems;
  report.healthy = problems.length === 0;

  if (JSON_OUT) {
    console.log(JSON.stringify(report, null, 2));
    process.exit(problems.length ? 1 : 0);
  }

  console.log(`Checked ${BASE} at ${report.checkedAt}\n`);
  for (const p of report.pages) {
    console.log(
      `  ${p.ok ? "ok  " : "FAIL"} ${p.status} ${p.path}` +
        (p.status === 200
          ? `   ${p.stylesheets} stylesheet(s), ${p.scripts} script(s), ${p.assets} asset(s)`
          : `   ${p.type || "no response"}`),
    );
  }
  const bad = report.assets.filter((a) => a.status !== 200);
  console.log(
    `\n  ${report.assets.length} distinct asset(s) checked, ${bad.length} failing`,
  );
  for (const a of bad)
    console.log(`    FAIL ${a.status} ${new URL(a.url).pathname}`);

  if (!problems.length) {
    console.log("\nSite is healthy.");
    process.exit(0);
  }
  console.error(`\n${problems.length} problem(s):\n`);
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
