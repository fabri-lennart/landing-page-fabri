# Portfolio handoff

This is Fabricio Lennart's local portfolio redesign. Keep the work reviewable in
Neovim and do not publish or push it until Fabricio approves the preview.

## Where to find the design decisions

- **Joplin:** `Fabri > Business > Personal Brand Manual` (note ID
  `eb31e94642584e529fa25422151a6f9a`). It contains the brand rules, booking
  setup, project evidence, Figma link and the current handoff.
- **Figma Design:** https://www.figma.com/design/rWYpxQPa7cEyMAqCAhtHTj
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

No private client project, data, screenshot, code or result belongs in this
public portfolio. Keep the site English-language; illustrative visuals must
remain clearly marked. The local branch may be committed for review, but the
user wants to give an explicit OK before the new version is pushed.
