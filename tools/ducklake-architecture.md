# DuckLake portfolio case

The third selected-work card now features
[`fabri-lennart/ducklake-architecture`](https://github.com/fabri-lennart/ducklake-architecture).
It replaces the Hockey card. On 2026-12-28 the GitHub repository API returned
404 for `fabri-lennart/Hockey-Teams-ELT-Pipeline`; that response does not distinguish
a private repository from one that is missing. The earlier Hockey case, capture
tools and media remain available at their existing paths for old links.

## Evidence and scope

- Copy follows the project's README, blob
  `bfb6e9462dc160b64b45fd79bd0f17c2005d86a5`, and its commented SQLite catalog
  walkthrough, blob `810ceba961c60aa3665e1724dfd022d2977c0f7e`.
- The local demo uses 9,554,722 NYC taxi trips from January through March 2024,
  DuckDB, a SQLite catalog and Parquet files.
- Iceberg, Delta Lake and Hudi are compared through their metadata architecture.
  The case does not claim a four-format benchmark or a deployed shared setup.
- The GitHub API reported `stargazers_count: 2` on 2026-12-28. The home-page
  count is a snapshot, with a link to the repository's stargazers.

## Original visual

`src/images/ducklake-architecture.gif` is Fabricio's author-provided LinkedIn
architecture GIF, copied without changing its bytes. It illustrates the query,
catalog and file paths. It is not footage of a query execution.

- Original response: HTTP 200, `Content-Type: image/gif`.
- Dimensions: 800 × 1000 pixels.
- Animation: 80 frames, 8 seconds per cycle.
- File size: 2,623,756 bytes.
- SHA-256: `cd5ee260cdd963eb84fb2053ce9f5db183f2fd9f7c26e6af85fb19dbcf95fd70`.

The GIF is served from this repository, rather than an expiring LinkedIn URL.
Both the home-page card and case page retain the complete original aspect ratio.

## Pages

- `index.html#ducklake`: selected-work card, source link and star count.
- `work/ducklake-architecture.html`: case, GIF and SQL walkthrough link.
- `work/browser-automation.html`: next-project navigation now points to DuckLake.

The existing forest/paper palette, Allo font and Microsoft Clarity setup are
retained. Clarity is included in the new case using the existing shared script;
the script does not send analytics from a localhost preview.
