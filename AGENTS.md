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

- `index.html`: landing page, selected cases and Google Calendar booking CTA.
- `src/styles/site.css`: canonical color tokens, type sizes, layout and responsive
  behavior; `src/styles/cases.css`: case page styling.
- `src/fonts/AlloVariable.woff2`: self-hosted Allo Variable; `OFL.txt` is its
  license. Check Figma's font availability before matching typography.
- `src/images/fabricio-green.png`: approved green portrait and hero brand cue.
- `src/images/tshirt-demo.gif`: real computer vision output from the public
  T-shirt Vision project.
- `src/images/browser-automation-demo.gif`: 900 x 500 loop of seven real
  WebDriver screenshots from the adapted Python/Helium run on SauceDemo.
  It shows login, sorting, adding a product and opening the cart. It is a
  documented adaptation of `web-automation`, not footage of its original
  event-page script or a continuous screen recording.
- `src/images/hockey-pipeline-demo.gif`: annotated code walkthrough of first-page
  HTML scrape -> Python records -> in-memory CSV/GCS -> BigQuery raw table. The
  two shown team rows come from the public sample page; cloud steps are from
  `main.py`, not a verified cloud recording.
- `tools/capture_browser_automation.py`, `tools/browser-automation-demo.md` and
  `tools/browser-automation-requirements.txt`: reproducible capture code,
  provenance, dependencies and exact difference from the original script.
- `tools/generate_hockey_demo.py`: reproduces the provisional Hockey GIF.
- `work/`: three featured case pages (T-shirt vision, browser automation,
  Hockey pipeline) documenting scope and limits. Avoid claims beyond code and
  captured results.

The booking button uses `https://calendar.app.google/RMEMLee7sZAS9edF8` for
30-minute Wednesday and Friday slots in São Paulo time. Busy calendar events
block slots. The palette starts with forest `#172B1A`, paper `#F4F1EA`, leaf
`#C7D6A9`, moss `#6A7F30` and ink `#111015`; use the exact tokens in `site.css`.

## Review status and next visual iteration

The T-shirt computer vision footage is the visual direction Fabri likes.
Case 02 now has a real captured Helium/Edge headless run on public SauceDemo,
but Fabri has not reviewed its integrated appearance. The Hockey GIF in case
03 remains **provisional**: Fabri wants real footage of scraping, parsing and
data processing rather than a diagram. The related tasks are in his Trello:

- Case 02, captured adaptation awaiting visual review:
  https://trello.com/c/sNnasHwn
- Case 03, with a real public scrape and the last verified pipeline output:
  https://trello.com/c/XZ2zeQhE

The public `web-automation` repo has an original 1:17 video at
https://www.youtube.com/watch?v=04j1dgv_5Ro. Its Python/Helium script opens a
configured events page, clicks filters/tabs and enters a search; it has no
result assertions and is UI automation, not a data pipeline. Its committed
`config.ini` is a placeholder. The new portfolio capture uses the same Helium
approach but changes the target/actions to SauceDemo and adds assertions for
sort order, cart badge and cart content. Read the capture note before editing
the case copy; never attribute its SauceDemo actions to original `main.py`.

The Figma file has four boards with editable foundations, desktop/mobile
applications, case treatments and source-media posters. Allo Variable is the
canonical site font; it was unavailable in the Figma editor, so editable text
there currently uses Inter with Allo metrics documented. Figma's case 02 poster
and the Joplin note still refer to the earlier LinkedIn draft; update them
when UI work is allowed again. The Figma Starter tool limit
prevented a final screenshot after placing the posters; visually check the
applications board and correct a slight crop at the bottom booking CTA when
Figma editing is available again.

No private client project, data, screenshot, code or result belongs in this
public portfolio. Keep the site English-language; illustrative visuals must
remain clearly marked. The local branch may be committed for review, but the
user wants to give an explicit OK before the new version is pushed.
