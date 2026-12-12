# Release notes to blog — run 300

| | |
| --- | --- |
| When | `2026-12-12T16:21:35Z` |
| Mode | **FULL RUN** (scheduled daily run) |
| Trigger | `schedule` |
| Commit | `1fed87750c7b21fba9363f8692dd785315a0a080` |
| Result | **success** |
| Quality gate | needs review |
| Run | https://github.com/pitchprint/docs/actions/runs/48996971032 |

## Steps

| Step | Outcome |
| --- | --- |
| Install | ok |
| Tests | ok |
| Fetch feed | ok |
| Benchmark | ok |
| Preview | ok |
| Branch guard | ok |
| Import | ok |
| Additions-only guard | ok |
| Broken links | **FAILED** |
| Pull request | ok |
| Auto-merge | – |

## Output

### install

```

added 3 packages, and audited 4 packages in 579ms

found 0 vulnerabilities
```

### tests

```

The import comment is prose, not markup
  ok    a comment mentioning <AccordionGroup> is not read as a tag

Content loss
  ok    a whole heading and its section dropped — rejected
  ok    a whole heading and its section dropped — says why
  ok    an image dropped — rejected
  ok    an image dropped — says why
  ok    an external link dropped — rejected
  ok    an external link dropped — says why
  ok    half the prose cut away — rejected
  ok    half the prose cut away — says why
  ok    the body duplicated — rejected
  ok    the body duplicated — says why

House style
  ok    a component that is not in the allowlist — rejected
  ok    a component that is not in the allowlist — says why
  ok    an unbalanced component — rejected
  ok    an unbalanced component — says why
  ok    a heading at the wrong level — rejected
  ok    a heading at the wrong level — says why
  ok    an image left pointing at the blog — rejected
  ok    an image left pointing at the blog — says why
  ok    an image outside a Frame — rejected
  ok    an image outside a Frame — says why
  ok    an unescaped brace in prose — rejected
  ok    an unescaped brace in prose — says why
  ok    the Update header mangled — rejected
  ok    the Update header mangled — says why
  ok    the rss line removed — rejected
  ok    the rss line removed — says why

Passes the gate but still needs a person
  ok    missing alt text does not fail the gate
  ok    but it is not clean
  ok    and it says so
  ok    an un-accordioned bug-fix section does not fail the gate
  ok    but it is not clean
  ok    and it says so

The floor is a dial, not a constant
  ok    rejected at 99%
  ok    accepted at 50%
  ok    same score either way
  ok    the score is between 50 and 99

proseWords ignores markup, not words
  ok    strips tags
  ok    keeps link text
  ok    drops our import comment

All release-note gate tests passed.

Label conventions
  ok    WK48-25 in 2025 is week 48
  ok    WK21-46 in 2021 is week 46 (year-first era)
  ok    WK26-26 in 2026 is week 26
  ok    the transposed WK26-40 in 2026 reads as week 40
  ok    a non-WK label does not throw

Anchors
  ok    slugged from the heading
  ok    punctuation dropped

Card descriptions
  ok    takes the first sentence
  ok    a short body is kept whole
  ok    empty body gives empty string
  ok    images and frames are stripped
  ok    link syntax becomes its text
  ok    braces are escaped so the MDX build survives
  ok    inline code is left alone
  ok    a long body is cut and marked

The card grid
  ok    uses CardGroup cols={2}, like Related articles
  ok    one Card per release
  ok    uses an icon the repo already uses
  ok    links to the feature's own anchor
  ok    links internally, not to the Ghost blog
  ok    the release and date are shown
  ok    the description explains the change
  ok    carries a What's new heading

The Latest badge
  ok    the first card carries it
  ok    only one card carries it
  ok    it is on the newest, which is the first entry
  ok    cards keep the order they were given
  ok    a lone release still gets the badge
  ok    and only once
  ok    Badge is a component the repo already uses
  ok    the marker records the labels

Placing it in the article
  ok    the block is present
  ok    it goes at the BOTTOM
  ok    it comes after Related articles
  ok    EVERYTHING ELSE IS UNCHANGED
  ok    the hand-written Note survives
  ok    the hand-written ReleaseLink survives
  ok    the Related articles CardGroup survives
  ok    braces in the body survive untouched

Line endings
  ok    CRLF preserved — no bare LF introduced
  ok    an LF file stays LF

Running twice
  ok    is a no-op
  ok    only one block exists
  ok    only one What's new heading

Reading back what is there
  ok    both labels recognised
  ok    no block means no labels
  ok    a non-WK label is recognised too

Adding a release later
  ok    the new release appears
  ok    the old ones remain
  ok    the marker is updated
  ok    the article body is still untouched

The guard (sabotaged input)
  ok    a file with no frontmatter — refuses
  ok    a file with no frontmatter — says why
  ok    a block carrying a stray end marker — refuses
  ok    a block carrying a stray end marker — says why

The guard's comparison actually sees body changes
  ok    a changed line outside the block is detected

All release-link tests passed.

Reading a page's assets
  ok    finds the stylesheet
  ok    finds the script
  ok    finds the preloaded font
  ok    finds the icon
  ok    ignores third-party origins
  ok    ignores rel=canonical
  ok    resolves relative paths against the page

Things that are not assets
  ok    data: URIs ignored
  ok    fragments and mailto ignored
  ok    a malformed base does not throw
  ok    empty html gives nothing

THE REGRESSION TEST — October's outage must be caught
  ok    a 200 page with no stylesheet is NOT healthy
  ok    it counts zero stylesheets
  ok    it names the failure in terms someone will recognise
  ok    it is not fooled by the content being intact

A healthy page
  ok    passes
  ok    counts its stylesheets
  ok    counts its scripts
  ok    no problems reported

Pages that do not load at all
  ok    404 fails
  ok    and says the status
  ok    no response fails
  ok    markdown instead of HTML fails
  ok    and says so

Judging an asset
  ok    200 is fine
  ok    403 is a problem
  ok    it names the path
  ok    it names the responding server — AmazonS3 here is the whole diagnosis
  ok    it points at the CDN behaviour for a root path
  ok    a non-root path does not mention CDN behaviours
  ok    a timeout is a problem too

How Mintlify actually ships JavaScript
  ok    a modulepreloaded .js counts as a script
  ok    so the page passes
  ok    a preloaded font does NOT count as a script

Root asset coverage
  ok    both prefixes are watched
  ok    seeing none of them is itself a problem
  ok    seeing both is fine
  ok    junk urls do not throw
  ok    an ITERATOR of urls is read correctly, not drained by the first prefix
  ok    and a Set works too
  ok    an iterator missing one prefix still reports exactly that one

The whole verdict, on the outage fixture
  ok    the run reports problems
  ok    it would exit non-zero
          (4 problem(s) reported for the outage page)

All site-check tests passed.
```

### fetch

```

> helpscout-docs-client@1.0.0 blog-fetch
> node scripts/fetch-blog-releases.js

Fetching https://blog.pitchprint.com/rss/

13 release note(s) cached to data/blog-releases.json (2 other post(s) ignored).
  newest: Release WK26-47 — Thu, 19 Nov 2026 14:13:43 GMT
```

### benchmark

```

> helpscout-docs-client@1.0.0 blog-benchmark
> node scripts/ingest-blog-releases.mjs --benchmark

Conversion compared against the hand-written blocks.

  WK40-26  (1 October 2026)
    words     790 hand-written vs 790 converted  (100%)
    headings  0 vs 0
    images    4 vs 4  (4 in the post)
    accordion yes vs yes

  WK26-26  (25 June 2026)
    words     668 hand-written vs 594 converted  (89%)
    headings  7 vs 0
    images    5 vs 5  (5 in the post)
    accordion yes vs yes

  WK19-26  (7 May 2026)
    words     907 hand-written vs 949 converted  (105%)
    headings  6 vs 0
    images    8 vs 10  (10 in the post)
    accordion yes vs yes

  WK12-26  (19 March 2026)
    words     583 hand-written vs 502 converted  (86%)
    headings  6 vs 0
    images    6 vs 6  (6 in the post)
    accordion yes vs yes

  WK09-26  (26 February 2026)
    words     565 hand-written vs 463 converted  (82%)
    headings  5 vs 0
    images    6 vs 6  (6 in the post)
    accordion yes vs yes

  WK48-25  (27 November 2025)
    words     711 hand-written vs 694 converted  (98%)
    headings  3 vs 0
    images    3 vs 3  (3 in the post)
    accordion yes vs yes

  WK45-25  (6 November 2025)
    words     640 hand-written vs 553 converted  (86%)
    headings  4 vs 0
    images    9 vs 9  (9 in the post)
    accordion yes vs yes

  WK41-25  (9 October 2025)
    words     491 hand-written vs 446 converted  (91%)
    headings  4 vs 0
    images    4 vs 4  (4 in the post)
    accordion yes vs yes

  WK35-25  (28 August 2025)
    words     576 hand-written vs 496 converted  (86%)
    headings  3 vs 0
    images    7 vs 7  (7 in the post)
    accordion yes vs yes

  WK32-25  (7 August 2025)
    words     630 hand-written vs 534 converted  (85%)
    headings  2 vs 0
    images    9 vs 9  (9 in the post)
    accordion yes vs yes

  WK30-25  (24 July 2025)
    words     788 hand-written vs 705 converted  (89%)
    headings  4 vs 0
    images    8 vs 8  (8 in the post)
    accordion no vs yes

  WK23-25  (5 June 2025)
    words     903 hand-written vs 802 converted  (89%)
    headings  6 vs 0
    images    6 vs 6  (6 in the post)
    accordion yes vs yes

12 post(s) compared. Words near 100% with matching headings and images
means the conversion carries the content. The accordion row is the known
gap, and is flagged on every run.
```

### preview

```

> helpscout-docs-client@1.0.0 blog-sync
> node scripts/ingest-blog-releases.mjs

  skipped WK40-26 — already in blog/releases/2026.mdx
  skipped WK26-26 — already in blog/releases/2026.mdx
  skipped WK19-26 — already in blog/releases/2026.mdx
  skipped WK12-26 — already in blog/releases/2026.mdx
  skipped WK09-26 — already in blog/releases/2026.mdx
  skipped WK48-25 — already in blog/releases/2025.mdx
  skipped WK45-25 — already in blog/releases/2025.mdx
  skipped WK41-25 — already in blog/releases/2025.mdx
  skipped WK35-25 — already in blog/releases/2025.mdx
  skipped WK32-25 — already in blog/releases/2025.mdx
  skipped WK30-25 — already in blog/releases/2025.mdx
  skipped WK23-25 — already in blog/releases/2025.mdx

  NOTE  "Release WK26-47" was published 19 November 2026, which is WK47-26. Filed as WK47-26 — the digits in the post title look transposed.
  NOTE  "Release WK26-40" was published 1 October 2026, which is WK40-26. Filed as WK40-26 — the digits in the post title look transposed.

1 release note(s) on the blog but not in the docs:

  WK47-26  19 November 2026
    title     Release WK26-47
    into      blog/releases/2026.mdx
    source    https://blog.pitchprint.com/release-wk26-47/
    fidelity  100% of the post's prose (floor 95%)
    images    4
    NEEDS     4 image(s) have no alt text
    NEEDS     the bug-fix section is not wrapped in an <AccordionGroup>

Needs review: at least one block was rejected or needs a person before merging.

Dry run — nothing written. Re-run with --write to apply.
```

### ingest

```

> helpscout-docs-client@1.0.0 blog-sync
> node scripts/ingest-blog-releases.mjs --write

  skipped WK40-26 — already in blog/releases/2026.mdx
  skipped WK26-26 — already in blog/releases/2026.mdx
  skipped WK19-26 — already in blog/releases/2026.mdx
  skipped WK12-26 — already in blog/releases/2026.mdx
  skipped WK09-26 — already in blog/releases/2026.mdx
  skipped WK48-25 — already in blog/releases/2025.mdx
  skipped WK45-25 — already in blog/releases/2025.mdx
  skipped WK41-25 — already in blog/releases/2025.mdx
  skipped WK35-25 — already in blog/releases/2025.mdx
  skipped WK32-25 — already in blog/releases/2025.mdx
  skipped WK30-25 — already in blog/releases/2025.mdx
  skipped WK23-25 — already in blog/releases/2025.mdx

  NOTE  "Release WK26-47" was published 19 November 2026, which is WK47-26. Filed as WK47-26 — the digits in the post title look transposed.
  NOTE  "Release WK26-40" was published 1 October 2026, which is WK40-26. Filed as WK40-26 — the digits in the post title look transposed.

1 release note(s) on the blog but not in the docs:

  WK47-26  19 November 2026
    title     Release WK26-47
    into      blog/releases/2026.mdx
    source    https://blog.pitchprint.com/release-wk26-47/
    fidelity  100% of the post's prose (floor 95%)
    images    4
    NEEDS     4 image(s) have no alt text
    NEEDS     the bug-fix section is not wrapped in an <AccordionGroup>

Needs review: at least one block was rejected or needs a person before merging.

Downloading images…
  got  /blog/images/2026/11/image-1.png
  got  /blog/images/2026/11/image-2.png
  got  /blog/images/2026/11/image-3.png
  got  /blog/images/2026/11/image-4.png

Written:
  blog/releases/2026.mdx (+1)

Every pre-existing release note is byte-for-byte unchanged (verified after writing).
Gate: NEEDS REVIEW — a person must look at this before it merges.
```

### guard

```
Additions only — no published release note was modified or deleted.
New images:
  ?? blog/images/2026/11/
```

### links

```

> helpscout-docs-client@1.0.0 links
> node scripts/check-links.mjs

Running mint broken-links…

7 reported in published content, 1 ignored outside docs/ and blog/

7 NEW broken link(s) — these were not broken before:

  docs/index.mdx
    -> /docs/images/home/hero.png
    -> /docs/images/home/modal.png
    -> /docs/images/home/ai-generator.gif
    -> /docs/images/home/data-form-new.png
    -> /docs/images/home/smart-resize.png
    -> /docs/images/home/transp-high-res.png
    -> /docs/images/home/spark-new.png

If these are genuine, fix the links. If they are more false positives,
accept them with: npm run links -- --write
```

### pr

```
Switched to a new branch 'release-notes-sync'
[release-notes-sync 482a955] Import release note(s) from the blog
 5 files changed, 64 insertions(+)
 create mode 100644 blog/images/2026/11/image-1.png
 create mode 100644 blog/images/2026/11/image-2.png
 create mode 100644 blog/images/2026/11/image-3.png
 create mode 100644 blog/images/2026/11/image-4.png
To https://github.com/pitchprint/docs
 + 4627586...482a955 release-notes-sync -> release-notes-sync (forced update)
https://github.com/pitchprint/docs/pull/20
Updated pull request #20.
```
