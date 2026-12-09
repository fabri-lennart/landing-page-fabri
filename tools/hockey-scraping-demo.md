# Hockey scraping GIF — real source and local CSV

`src/images/hockey-scraping-dataframe-demo.gif` (900 × 435, close to the
computer-vision case's 676 × 326 ratio) uses screenshots and literal output
from a real headless Edge + Playwright run. Its four distinct stages are:

1. The public [Scrape This Site hockey table](https://www.scrapethissite.com/pages/forms/).
2. A uniformly scaled screenshot of the real table with selected DOM rows,
   beside the **actual parsed Python dictionary** for its first row. The
   green row highlights are temporary annotations applied to the page.
3. An HTML table produced by `df.to_html()` from the actual 25 × 9 Pandas
   DataFrame. The frame displays six of its nine columns.
4. Literal CSV lines read from the file written locally by this run, after
   `pd.read_csv()` verifies its 25 × 9 shape and first row.

The browser states are genuine; the GIF is an edited sequence of captured
states and data output, rather than continuous screen video.

## Relation to the public project

- Source: [Hockey-Teams-ELT-Pipeline/main.py](https://github.com/fabri-lennart/Hockey-Teams-ELT-Pipeline/blob/main/main.py), blob SHA `ba9f0c2b8bb57b1e53b40191704553b1ff4f3548`.
- The capture script uses the source project's URL, `tr.team` selector and
  nine `td` selectors with the same stripping logic. It scrapes the **first
  page only**, as the published code does. The README describes a paginated
  source, but the published `main.py` does not traverse additional pages.
- Pandas writes those actual records to `hockey_teams.csv`. The capture script
  reads the file back and checks that it contains 25 rows × 9 columns, with
  Boston Bruins / 1990 / 44 wins in the first row. The DataFrame view comes
  from the in-memory `df`; the CSV view comes from the read-back file. Neither
  uses hand-written example teams.
- The public project's GCS and BigQuery functions are **not run** in this
  capture. The GIF must not imply a completed cloud load or production run.

## Reproduce on Windows

Requires Python 3.12+, Microsoft Edge, Pandas, Playwright and Pillow. From the
portfolio repository root:

```powershell
python -m pip install pandas playwright pillow
python tools\capture_hockey_scraping.py
```

Playwright launches the installed Edge browser in headless mode (no visible
window). The command regenerates `src/images/hockey-scraping-dataframe-demo.gif`.
It stores `hockey_teams.csv`, HTML previews, raw screenshots, annotated frames
and `run-report.json` locally under
`tools/.hockey-scraping-capture/`; do not stage this local evidence directory.

The report records the public HTTP response, first-page row count, all nine
field names, first/last extracted records, CSV hash, browser version and the
fact that cloud stages were not executed. Portfolio copy should say **real
first-page scraping and verified local CSV output**.
