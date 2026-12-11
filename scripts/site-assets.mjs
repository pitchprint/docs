// Deciding whether a live page and its assets are healthy.
//
// Pure functions, no network, so the tests can feed them the exact HTML of a
// broken page and check the verdict. Used by check-site.mjs.

/** Asset paths served from the domain root rather than under the base path. */
export const ROOT_ASSET_PREFIXES = ["/_mintlify/", "/mintlify-assets/"];

/**
 * Asset URLs a page says it needs.
 *
 * Regex rather than a DOM: the only thing read is the href/src of link and
 * script tags, and adding a parser dependency to a health check that has to
 * run when things are already broken is a poor trade.
 *
 * Third-party origins are ignored on purpose. A failing Google Fonts host is
 * not this site's routing being wrong, and would make the check flap.
 */
export function assetsIn(html, base) {
  const found = new Map();
  let origin;
  try {
    origin = new URL(base).origin;
  } catch {
    return [];
  }

  const add = (raw, kind) => {
    if (!raw || /^(data:|mailto:|tel:|#)/i.test(raw)) return;
    let abs;
    try {
      abs = new URL(raw, base);
    } catch {
      return;
    }
    if (abs.origin !== origin) return;
    if (!found.has(abs.toString())) found.set(abs.toString(), kind);
  };

  for (const m of String(html).matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = (tag.match(/\brel=["']([^"']+)["']/i) || [])[1] || "";
    const href = (tag.match(/\bhref=["']([^"']+)["']/i) || [])[1];
    if (/stylesheet/i.test(rel)) add(href, "stylesheet");
    else if (/preload|modulepreload/i.test(rel)) add(href, "preload");
    else if (/icon/i.test(rel)) add(href, "icon");
  }

  for (const m of String(html).matchAll(
    /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi,
  )) {
    add(m[1], "script");
  }

  return [...found].map(([url, kind]) => ({ url, kind }));
}

/**
 * Judge one page response.
 *
 * The check that matters is `stylesheets === 0`. That is precisely how the
 * October outage looked from outside: every page returned 200 with its content
 * intact, and not one stylesheet came with it.
 */
export function judgePage({ path, status, type, html, url }) {
  const problems = [];

  if (status !== 200) {
    problems.push(`${path} returned ${status || "no response"}`);
    return { ok: false, problems, stylesheets: 0, scripts: 0, assets: [] };
  }
  if (!/html/i.test(type || "")) {
    // The site content-negotiates. Asking without an HTML Accept header gets
    // Markdown back, which carries no asset references — a check that accepted
    // it would pass while seeing none of what it exists to see.
    problems.push(`${path} returned ${type || "no content type"}, not HTML`);
    return { ok: false, problems, stylesheets: 0, scripts: 0, assets: [] };
  }

  const assets = assetsIn(html, url);
  const stylesheets = assets.filter((a) => a.kind === "stylesheet").length;
  // Mintlify ships its JavaScript as <link rel="modulepreload">, not
  // <script src>. Counting only script tags reported "references no script"
  // on every page of a perfectly healthy site.
  const scripts = assets.filter(
    (a) =>
      a.kind === "script" ||
      (a.kind === "preload" && /\.m?js(\?|$)/i.test(a.url)),
  ).length;

  if (stylesheets === 0) {
    problems.push(
      `${path} references NO stylesheet — this is exactly how the unstyled-page outage looked`,
    );
  }
  if (scripts === 0) problems.push(`${path} references no script`);

  return { ok: problems.length === 0, problems, stylesheets, scripts, assets };
}

/** Judge one asset response. Returns a problem string, or null if fine. */
export function judgeAsset({ url, kind, status, server, error }) {
  if (status === 200) return null;
  let path = url;
  try {
    path = new URL(url).pathname;
  } catch {
    /* keep the raw string */
  }
  const rootPath = ROOT_ASSET_PREFIXES.some((p) => path.startsWith(p));
  return (
    `${kind} ${path} returned ${status || error || "no response"}` +
    (server ? ` from ${server}` : "") +
    (rootPath
      ? "  <- a root asset path; check the CDN has a behaviour for it"
      : "")
  );
}

/**
 * Having found no root assets at all is itself a problem.
 *
 * Without this, a page that failed to render its <head> properly would report
 * zero assets, zero failures, and a clean bill of health.
 */
export function judgeRootCoverage(assetUrls) {
  const problems = [];
  // Materialise ONCE. This used to spread the argument inside the loop, which
  // works for an array and silently fails for an iterator: the first prefix
  // drained it and the second always reported nothing found. The live run said
  // no /mintlify-assets/ asset existed while printing ten of them.
  const urls = [...assetUrls];
  for (const prefix of ROOT_ASSET_PREFIXES) {
    const seen = urls.filter((u) => {
      try {
        return new URL(u).pathname.startsWith(prefix);
      } catch {
        return false;
      }
    });
    if (!seen.length) {
      problems.push(
        `no asset under ${prefix} was referenced by any page checked — ` +
          "either the site stopped using that path, or the HTML never loaded properly",
      );
    }
  }
  return problems;
}
