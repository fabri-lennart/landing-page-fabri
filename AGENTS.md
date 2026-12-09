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
- `src/images/linkedin-analytics-demo.gif`: illustrative English-label walkthrough
  of visible text -> parser -> dated Pandas rows -> KNIME. Values are fictional;
  published parser currently recognizes Spanish source headings.
- `src/images/hockey-pipeline-demo.gif`: annotated code walkthrough of first-page
  HTML scrape -> Python records -> in-memory CSV/GCS -> BigQuery raw table. The
  two shown team rows come from the public sample page; cloud steps are from
  `main.py`, not a verified cloud recording.
- `tools/generate_linkedin_demo.py` and `tools/generate_hockey_demo.py`: reproduce
  the two explanatory GIFs using Pillow.
- `work/`: three case pages documenting scope and limits. Public repositories
  are linked in each case page; avoid claims beyond their committed code.

The booking button uses `https://calendar.app.google/RMEMLee7sZAS9edF8` for
30-minute Wednesday and Friday slots in São Paulo time. Busy calendar events
block slots. The palette starts with forest `#172B1A`, paper `#F4F1EA`, leaf
`#C7D6A9`, moss `#6A7F30` and ink `#111015`; use the exact tokens in `site.css`.

## Review status and next visual iteration

The T-shirt computer vision footage is the visual direction Fabri likes. The
LinkedIn and Hockey GIFs are **provisional**: Fabri finds their diagram-like
style too artificial and wants footage of an actual browser automation,
scraping, parsing and data processing run. Do not treat these two assets as
approved. The next tasks are in his personal Trello board:

- Case 02, including a review of the existing `web-automation` demo video:
  https://trello.com/c/sNnasHwn
- Case 03, with a real public scrape and the last verified pipeline output:
  https://trello.com/c/XZ2zeQhE

The public `web-automation` repo has a real 1:17 demo at
https://www.youtube.com/watch?v=04j1dgv_5Ro. Its Python/Helium script opens a
configured page, clicks event filters/tabs and enters a search; it has no
result assertions and is UI automation/QA, not a data pipeline. Its committed
`config.ini` points to a placeholder URL and its README references a missing
example config, so the repo needs cleanup before being claimed as a
reproducible case. The ~00:38-00:43 browser segment may yield real footage,
but verify the visible interaction in any eventual crop before labeling it.

The Figma file has four boards with editable foundations, desktop/mobile
applications, case treatments and source-media posters. Allo Variable is the
canonical site font; it was unavailable in the Figma editor, so editable text
there currently uses Inter with Allo metrics documented. The two provisional
GIFs appear as static source frames in Figma. The Figma Starter tool limit
prevented a final screenshot after placing the posters; visually check the
applications board and correct a slight crop at the bottom booking CTA when
Figma editing is available again.

No private client project, data, screenshot, code or result belongs in this
public portfolio. Keep the site English-language; illustrative visuals must
remain clearly marked. The local branch may be committed for review, but the
user wants to give an explicit OK before the new version is pushed.
