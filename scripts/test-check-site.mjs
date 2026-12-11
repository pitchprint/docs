// Tests for the live-site health check.
//
// The centrepiece is the regression test: the HTML of a page in the exact
// state the site was in for six weeks — 200 OK, content intact, not one
// stylesheet — must be judged BROKEN. If that test ever goes green on that
// fixture, the check has stopped being worth running.
//
// No network here. check-site.mjs does the fetching; these functions do the
// judging, and judging is the part that can be wrong.
//
//   node scripts/test-check-site.mjs

import {
  assetsIn,
  judgePage,
  judgeAsset,
  judgeRootCoverage,
  ROOT_ASSET_PREFIXES,
} from "./site-assets.mjs";

let failures = 0;
const check = (name, ok, detail = "") => {
  if (ok) console.log(`  ok    ${name}`);
  else {
    failures++;
    console.error(`  FAIL  ${name}${detail ? `\n          ${detail}` : ""}`);
  }
};

const URL_ = "https://pitchprint.com/docs/tutorial/canvas-adjuster-module";

/* ----------------------------------------------------------- fixtures */

const HEALTHY = `<!doctype html>
<html><head>
  <link rel="stylesheet" href="/_mintlify/assets/css/main.8f2a.css">
  <link rel="preload" as="font" href="/_mintlify/assets/fonts/inter/Inter-latin.woff2">
  <link rel="icon" href="/mintlify-assets/favicon.ico">
  <link rel="canonical" href="https://pitchprint.com/docs/tutorial/canvas-adjuster-module">
  <script src="/_mintlify/assets/js/app.3c1b.js"></script>
  <script src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>
</head><body><h1>Canvas Adjuster Module</h1></body></html>`;

// What the site actually served between 23 October and the CloudFront fix:
// the document arrives whole, and nothing it needs comes with it.
const OUTAGE = `<!doctype html>
<html><head>
  <link rel="canonical" href="https://pitchprint.com/docs/tutorial/canvas-adjuster-module">
  <title>Canvas Adjuster Module</title>
</head><body>
  <a href="#main">Skip to main content</a>
  <h1>Canvas Adjuster Module</h1>
  <p>Let customers resize the canvas using your preset sizes or their own values.</p>
</body></html>`;

/* ------------------------------------------------------------ parsing */

console.log("\nReading a page's assets");
{
  const a = assetsIn(HEALTHY, URL_);
  const kinds = (k) =>
    a.filter((x) => x.kind === k).map((x) => new URL(x.url).pathname);

  check(
    "finds the stylesheet",
    kinds("stylesheet").includes("/_mintlify/assets/css/main.8f2a.css"),
  );
  check(
    "finds the script",
    kinds("script").includes("/_mintlify/assets/js/app.3c1b.js"),
  );
  check(
    "finds the preloaded font",
    kinds("preload").includes(
      "/_mintlify/assets/fonts/inter/Inter-latin.woff2",
    ),
  );
  check(
    "finds the icon",
    kinds("icon").includes("/mintlify-assets/favicon.ico"),
  );
  check(
    "ignores third-party origins",
    !a.some((x) => x.url.includes("googletagmanager")),
    "a failing third-party host is not this site's routing being wrong",
  );
  check("ignores rel=canonical", !a.some((x) => x.kind === "canonical"));
  check(
    "resolves relative paths against the page",
    a.every((x) => x.url.startsWith("https://pitchprint.com/")),
  );
}

console.log("\nThings that are not assets");
{
  const a = assetsIn(
    `<link rel="stylesheet" href="data:text/css,body{}">
     <script src="#"></script>
     <a href="mailto:x@y.com">mail</a>
     <link rel="stylesheet" href="">`,
    URL_,
  );
  check("data: URIs ignored", !a.some((x) => x.url.startsWith("data:")));
  check("fragments and mailto ignored", a.length === 0, JSON.stringify(a));
  check(
    "a malformed base does not throw",
    assetsIn(HEALTHY, "not a url").length === 0,
  );
  check("empty html gives nothing", assetsIn("", URL_).length === 0);
}

/* ----------------------------------------------- the regression test */

console.log("\nTHE REGRESSION TEST — October's outage must be caught");
{
  const v = judgePage({
    path: "/docs/tutorial/canvas-adjuster-module",
    status: 200,
    type: "text/html",
    html: OUTAGE,
    url: URL_,
  });

  check("a 200 page with no stylesheet is NOT healthy", !v.ok);
  check("it counts zero stylesheets", v.stylesheets === 0, `${v.stylesheets}`);
  check(
    "it names the failure in terms someone will recognise",
    v.problems.some((p) => /NO stylesheet/.test(p)),
    v.problems.join(" | "),
  );
  check(
    "it is not fooled by the content being intact",
    OUTAGE.includes("Canvas Adjuster Module") && !v.ok,
    "the page had its heading and body; that is what made the outage easy to miss",
  );
}

console.log("\nA healthy page");
{
  const v = judgePage({
    path: "/docs",
    status: 200,
    type: "text/html",
    html: HEALTHY,
    url: URL_,
  });
  check("passes", v.ok, v.problems.join(" | "));
  check("counts its stylesheets", v.stylesheets === 1);
  check("counts its scripts", v.scripts === 1);
  check("no problems reported", v.problems.length === 0);
}

console.log("\nPages that do not load at all");
{
  const notFound = judgePage({
    path: "/docs/missing",
    status: 404,
    type: "text/html",
    html: "",
    url: URL_,
  });
  check("404 fails", !notFound.ok);
  check(
    "and says the status",
    notFound.problems.some((p) => /404/.test(p)),
  );

  const down = judgePage({
    path: "/docs",
    status: 0,
    type: "",
    html: "",
    url: URL_,
  });
  check("no response fails", !down.ok);

  // The site content-negotiates: ask without an HTML Accept header and it
  // hands back Markdown, which has no asset references. A checker that
  // accepted that would pass while seeing nothing.
  const md = judgePage({
    path: "/docs",
    status: 200,
    type: "text/markdown",
    html: "# Introduction",
    url: URL_,
  });
  check("markdown instead of HTML fails", !md.ok);
  check(
    "and says so",
    md.problems.some((p) => /not HTML/.test(p)),
    md.problems.join(" | "),
  );
}

/* ------------------------------------------------------------- assets */

console.log("\nJudging an asset");
{
  check(
    "200 is fine",
    judgeAsset({
      url: "https://pitchprint.com/_mintlify/a.css",
      kind: "stylesheet",
      status: 200,
    }) === null,
  );

  const p403 = judgeAsset({
    url: "https://pitchprint.com/_mintlify/assets/fonts/inter/Inter-latin.woff2",
    kind: "preload",
    status: 403,
    server: "AmazonS3",
  });
  check("403 is a problem", p403 !== null);
  check("it names the path", /\/_mintlify\/assets\/fonts/.test(p403), p403);
  check(
    "it names the responding server — AmazonS3 here is the whole diagnosis",
    /AmazonS3/.test(p403),
    p403,
  );
  check(
    "it points at the CDN behaviour for a root path",
    /CDN has a behaviour/.test(p403),
    p403,
  );

  const other = judgeAsset({
    url: "https://pitchprint.com/docs/img/x.png",
    kind: "icon",
    status: 404,
  });
  check(
    "a non-root path does not mention CDN behaviours",
    !/CDN has a behaviour/.test(other),
    other,
  );

  const dead = judgeAsset({
    url: "https://pitchprint.com/_mintlify/a.css",
    kind: "stylesheet",
    status: 0,
    error: "timeout",
  });
  check(
    "a timeout is a problem too",
    dead !== null && /timeout/.test(dead),
    dead,
  );
}

console.log("\nHow Mintlify actually ships JavaScript");
{
  // The real site uses <link rel="modulepreload"> and has no <script src> at
  // all. The first live run reported "references no script" on all four
  // healthy pages because of it.
  const REAL = `<!doctype html><html><head>
    <link rel="stylesheet" href="/_mintlify/assets/index-B3EFic18.css">
    <link rel="modulepreload" href="/_mintlify/assets/index-D87sq1so.js">
    <link rel="modulepreload" href="/_mintlify/assets/rolldown-runtime-Bjp52BOI.js">
    <link rel="icon" href="/mintlify-assets/favicon.ico">
  </head><body><h1>Docs</h1></body></html>`;
  const v = judgePage({
    path: "/docs",
    status: 200,
    type: "text/html",
    html: REAL,
    url: URL_,
  });
  check(
    "a modulepreloaded .js counts as a script",
    v.scripts === 2,
    `${v.scripts}`,
  );
  check("so the page passes", v.ok, v.problems.join(" | "));
  check(
    "a preloaded font does NOT count as a script",
    judgePage({
      path: "/docs",
      status: 200,
      type: "text/html",
      url: URL_,
      html: `<link rel="stylesheet" href="/a.css"><link rel="preload" as="font" href="/f.woff2">`,
    }).scripts === 0,
  );
}

console.log("\nRoot asset coverage");
{
  check("both prefixes are watched", ROOT_ASSET_PREFIXES.length === 2);
  check(
    "seeing none of them is itself a problem",
    judgeRootCoverage(["https://pitchprint.com/docs/x.css"]).length === 2,
    "a page whose head failed to render would otherwise report a clean bill of health",
  );
  check(
    "seeing both is fine",
    judgeRootCoverage([
      "https://pitchprint.com/_mintlify/a.css",
      "https://pitchprint.com/mintlify-assets/b.ico",
    ]).length === 0,
  );
  check(
    "junk urls do not throw",
    judgeRootCoverage(["not a url"]).length === 2,
  );

  // THE BUG THE FIRST LIVE RUN FOUND. check-site.mjs passes map.keys(), an
  // iterator. The old code spread it inside the loop over both prefixes, so
  // the first prefix drained it and the second always reported nothing found.
  // Every test here passed an array, which can be spread repeatedly, so none
  // of them could see it.
  {
    const urls = new Map([
      ["https://pitchprint.com/_mintlify/assets/index.css", "stylesheet"],
      ["https://pitchprint.com/mintlify-assets/favicon.ico", "icon"],
    ]);
    check(
      "an ITERATOR of urls is read correctly, not drained by the first prefix",
      judgeRootCoverage(urls.keys()).length === 0,
      judgeRootCoverage(urls.keys()).join(" | "),
    );
    check(
      "and a Set works too",
      judgeRootCoverage(new Set([...urls.keys()])).length === 0,
    );
    check(
      "an iterator missing one prefix still reports exactly that one",
      judgeRootCoverage(
        new Map([["https://pitchprint.com/_mintlify/a.css", 1]]).keys(),
      ).length === 1,
    );
  }
}

/* ------------------------------------------------- end to end, offline */

console.log("\nThe whole verdict, on the outage fixture");
{
  // Page judged, then every asset it referenced judged, as check-site.mjs does.
  const v = judgePage({
    path: "/docs",
    status: 200,
    type: "text/html",
    html: OUTAGE,
    url: URL_,
  });
  const problems = [
    ...v.problems,
    ...judgeRootCoverage(v.assets.map((a) => a.url)),
  ];
  check("the run reports problems", problems.length > 0);
  check(
    "it would exit non-zero",
    problems.length > 0,
    "this is what makes a scheduled run fail loudly instead of passing quietly",
  );
  console.log(
    `          (${problems.length} problem(s) reported for the outage page)`,
  );
}

console.log("");
if (failures) {
  console.error(`${failures} site-check test(s) failed.`);
  process.exit(1);
}
console.log("All site-check tests passed.");
