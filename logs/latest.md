# Help Scout sync — run 88

| | |
| --- | --- |
| When | `2026-12-31T07:45:34Z` |
| Mode | **FULL RUN** (full run) |
| Trigger | `schedule` |
| Commit | `1fed87750c7b21fba9363f8692dd785315a0a080` |
| Result | **failure** |
| Run | https://github.com/pitchprint/docs/actions/runs/52925796377 |

## Steps

| Step | Outcome |
| --- | --- |
| Preflight | ok |
| Install | ok |
| Tests | ok |
| Fetch | **FAILED** |
| Convert | – |
| Drift | – |
| Registry | – |
| Preview | – |
| Ingest | – |
| Broken links | – |
| Pull request | – |

## Output

### preflight

```
ok    HELPSCOUT_API_KEY is set (40 characters)
warn  ANTHROPIC_API_KEY is not set — new pages will ship in the
      plainer mechanical style. Not fatal.
ok    baseline committed (134 articles)

Preflight passed.
```

### install

```

added 3 packages, and audited 4 packages in 502ms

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

> helpscout-docs-client@1.0.0 example
> node --env-file=.env scripts/example.js

Fetching all articles with content...
file:///home/runner/work/docs/docs/scripts/helpscout.js:75
    throw new Error(`Help Scout API error ${res.status} on ${path}: ${text}`);
          ^

Error: Help Scout API error 401 on /collections?page=1: 
    at request (file:///home/runner/work/docs/docs/scripts/helpscout.js:75:11)
    at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
    at async fetchAllPages (file:///home/runner/work/docs/docs/scripts/helpscout.js:110:18)
    at async getAllArticles (file:///home/runner/work/docs/docs/scripts/helpscout.js:132:23)
    at async getAllArticlesWithContent (file:///home/runner/work/docs/docs/scripts/helpscout.js:184:21)
    at async file:///home/runner/work/docs/docs/scripts/example.js:14:18

Node.js v20.20.2
```
