# Portfolio handoff

This is Fabricio Lennart's local portfolio redesign. Keep the work reviewable in
Neovim and do not publish or push it until Fabricio approves the preview.

## Where to find the design decisions

- **Joplin:** `Fabri > Business > Personal Brand Manual` (note ID
  `eb31e94642584e529fa25422151a6f9a`). It contains the brand rules, booking
  setup, project evidence, Figma link and the current handoff.
- **Figma Design:** https://www.figma.com/design/rWYpxQPa7cEyMAqCAhtHTj
  - Foundations: https://www.figma.com/design/rWYpxQPa7cEyMAqCAhtHTj?node-id=2-32
  - Applications: https://www.figma.com/design/rWYpxQPa7cEyMAqCAhtHTj?node-id=3-2
  - Selected work: https://www.figma.com/design/rWYpxQPa7cEyMAqCAhtHTj?node-id=4-2
  - Production assets: https://www.figma.com/design/rWYpxQPa7cEyMAqCAhtHTj?node-id=5-2
- **Canonical code:** this repo on branch `codex/portfolio-rebrand`. The original
  checkout is `D:\Personal\projects\landing-page-fabri`; this isolated worktree
  is `C:\Users\fabri\.codex\worktrees\portfolio-rebrand\landing-page-fabri`.
- **Preview:** `http://127.0.0.1:8765/#work` while the local server is running.

## Implementation map

As of 2026-12-28, selected case 03 is DuckLake architecture. It replaces the
Hockey card because its source repository returns 404. Read
`tools/ducklake-architecture.md` for the new copy and original animated GIF
provenance. The earlier Hockey page and assets remain at their original paths
for existing links, outside the selected-work navigation.

- `index.html`: landing page, selected cases and Google Calendar booking CTA.
- `src/styles/site.css`: canonical color tokens, type sizes, layout and responsive
  behavior; `src/styles/cases.css`: case page styling.
- `src/fonts/AlloVariable.woff2`: self-hosted Allo Variable; `OFL.txt` is its
  license. Check Figma's font availability before matching typography.
- `src/images/fabricio-green.png`: approved green portrait and hero brand cue.
- `src/images/tshirt-demo.gif`: real computer vision output from the public
  T-shirt Vision project.
- `src/images/browser-automation-wide-demo.gif`: 900 x 435 loop of seven real
  WebDriver screenshots from the adapted Python/Helium run on SauceDemo.
  It shows login, sorting, adding a product and opening the cart. It is a
  documented adaptation of `web-automation`, not footage of its original
  event-page script or a continuous screen recording.
- `src/images/hockey-scraping-dataframe-demo.gif`: 900 x 435 loop of four
  captured browser states from a Playwright run on a public hockey table:
  source HTML; parsed dictionaries from 25 rows and 9 fields; a real Pandas
  DataFrame rendered with `df.to_html()`; and literal lines from a locally
  written and reread CSV. The CSV was checked as 25 rows x 9 columns.
  GCS and BigQuery are implemented in the source repository but not run in this
  capture. Read `tools/hockey-scraping-demo.md` before changing its claims.
- `tools/capture_browser_automation.py`, `tools/browser-automation-demo.md` and
  `tools/browser-automation-requirements.txt`: reproducible capture code,
  provenance, dependencies and exact difference from the original script.
- `tools/capture_hockey_scraping.py` and `tools/hockey-scraping-demo.md`:
  reproducible first-page scraping capture, verification and provenance.
- `work/`: selected case pages (T-shirt vision, browser automation,
  DuckLake architecture), plus the earlier Hockey case, documenting scope and limits. Avoid claims beyond code and
  captured results.

The booking button uses `https://calendar.app.google/RMEMLee7sZAS9edF8` for
30-minute Wednesday and Friday slots in São Paulo time. Busy calendar events
block slots. The palette starts with forest `#172B1A`, paper `#F4F1EA`, leaf
`#C7D6A9`, moss `#6A7F30` and ink `#111015`; use the exact tokens in `site.css`.

## Review status and next visual iteration

The T-shirt computer vision footage is the visual direction Fabri likes.
Case 02 has a real captured Helium/Edge headless run on public SauceDemo; its
seven original screenshots were reframed at native pixels into 900 x 435 after
Fabri noticed deformation. Case 03 now shows a real public scrape, parsed
dictionary, Pandas DataFrame and verified CSV rather than a repeated table
view. All three work cards use the vision case's dark forest panel, 1.17fr
visual column, 676:328 media frame, border and shadow. The two new GIFs retain
their aspect ratio with `object-fit: contain`; the Hockey case removes the
empty mobile frame gap. Fabri approved the current visual version on
2026-12-09 and authorized pushing it to main after the Microsoft Clarity
check. Tasks in Trello:

- Case 02, captured adaptation awaiting final review:
  https://trello.com/c/sNnasHwn
- Case 03, with a real public scrape and local CSV output:
  https://trello.com/c/XZ2zeQhE

The public `web-automation` repo has an original 1:17 video at
https://www.youtube.com/watch?v=04j1dgv_5Ro. Its Python/Helium script opens a
configured events page, clicks filters/tabs and enters a search; it has no
result assertions and is UI automation, not a data pipeline. Its committed
`config.ini` is a placeholder. The new portfolio capture uses the same Helium
approach but changes the target/actions to SauceDemo and adds assertions for
sort order, cart badge and cart content. Read the capture note before editing
the case copy; never attribute its SauceDemo actions to original `main.py`.

The existing Microsoft Clarity project ID is `vjuo3dwytd`, inherited from the
previous live site. `src/javascript/clarity.js` loads this ID across the
published HTML pages on `https://fabri-lennart.github.io` only; local previews
do not send analytics. `src/javascript/site.js` adds booking and email events
on the home page. Verify the same ID and all public page references if editing
analytics in a later iteration.

The Figma file has four boards with editable foundations, desktop/mobile
applications, case treatments and source-media posters. Allo Variable is the
canonical site font; it was unavailable in the Figma editor, so editable text
there currently uses Inter with Allo metrics documented. Figma's case 02 and
03 posters and the Joplin note still refer to earlier draft media; update them
when UI work is allowed again. The Figma Starter tool limit
prevented a final screenshot after placing the posters; visually check the
applications board and correct a slight crop at the bottom booking CTA when
Figma editing is available again.

No private client project, data, screenshot, code or result belongs in this
public portfolio. Keep the site English-language; illustrative visuals must
remain clearly marked. Fabri gave publishing approval on 2026-12-09,
contingent on retaining Microsoft Clarity.
