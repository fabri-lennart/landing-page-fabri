"""Capture actual first-page hockey scraping and local CSV output.

Adapted from Fabri's public Hockey-Teams-ELT-Pipeline/main.py. The selector and
nine per-row fields are the same. This standalone demonstration captures real
browser states and stops after a verified local CSV; it does not invoke GCS or
BigQuery. No cloud completion is implied by the GIF.
"""

from __future__ import annotations

import hashlib
import html
import io
import json
from datetime import datetime, timezone
from pathlib import Path

import pandas as pd
from PIL import Image, ImageDraw, ImageFont, ImageOps
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
OUT = HERE / ".hockey-scraping-capture"
OUT.mkdir(exist_ok=True)
SOURCE_URL = "https://www.scrapethissite.com/pages/forms/"
FIELDS = ("name", "year", "wins", "losses", "ot_losses", "pct", "gf", "ga", "diff")
FOREST, PAPER, LEAF = "#172B1A", "#F4F1EA", "#C7D6A9"


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(f"C:/Windows/Fonts/{name}", size)


def capture(page, index: int, label: str, code: str, raw_override: Image.Image | None = None) -> Path:
    raw_path = OUT / f"{index:02d}-raw.png"
    if raw_override is None:
        page.screenshot(path=str(raw_path))
    else:
        raw_override.save(raw_path)
    raw = Image.open(raw_path).convert("RGB")
    browser = ImageOps.pad(raw, (900, 361), color="#ffffff", method=Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (900, 435), FOREST)
    canvas.paste(browser, (0, 32))
    draw = ImageDraw.Draw(canvas)
    draw.text((18, 8), "WEB SCRAPING / REAL RUN", font=font("arialbd.ttf", 12), fill=PAPER)
    stage_source = {1: "PUBLIC HOCKEY TABLE", 2: "DOM EXTRACTION", 3: "PANDAS DATAFRAME", 4: "LOCAL CSV"}[index]
    draw.text((882, 8), f"PLAYWRIGHT / {stage_source}", font=font("arial.ttf", 11), fill=LEAF, anchor="ra")
    draw.rectangle((0, 393, 900, 435), fill=FOREST)
    draw.text((18, 403), f"{index:02d} / {label.upper()}", font=font("arialbd.ttf", 13), fill=LEAF)
    draw.text((882, 403), code, font=font("consola.ttf", 12), fill=PAPER, anchor="ra")
    path = OUT / f"{index:02d}-frame.png"
    canvas.save(path, optimize=True)
    print(f"{index:02d} {label}: {page.url}", flush=True)
    return path


def parsed_stage(source_screenshot: Path, first_row: dict[str, str], row_count: int) -> Image.Image:
    """Show a uniformly scaled source screenshot beside literal parsed values."""
    source = Image.open(source_screenshot).convert("RGB")
    stage = Image.new("RGB", (900, 361), FOREST)
    draw = ImageDraw.Draw(stage)
    draw.rectangle((0, 0, 555, 361), fill=PAPER)
    thumbnail = ImageOps.contain(source, (535, 281), method=Image.Resampling.LANCZOS)
    stage.paste(thumbnail, ((555 - thumbnail.width) // 2, 68))
    draw.text((22, 22), "SOURCE HTML TABLE / MATCHED ROWS", font=font("arialbd.ttf", 14), fill=FOREST)
    draw.rectangle((555, 0, 900, 361), fill=FOREST)
    draw.text((577, 17), "DOM → PYTHON RECORD", font=font("arialbd.ttf", 15), fill=LEAF)
    draw.text((577, 45), f"{row_count} rows · {len(first_row)} fields each", font=font("arial.ttf", 13), fill=PAPER)
    y = 80
    for key, value in first_row.items():
        display = value if value else "(blank)"
        draw.text((577, y), key, font=font("consola.ttf", 14), fill=LEAF)
        draw.text((747, y), display, font=font("consola.ttf", 14), fill=PAPER)
        y += 29
    return stage


def parse_row(row) -> dict[str, str]:
    # The same nine selectors and strip logic used by the public main.py.
    return {
        "name": row.query_selector("td.name").inner_text().strip(),
        "year": row.query_selector("td.year").inner_text().strip(),
        "wins": row.query_selector("td.wins").inner_text().strip(),
        "losses": row.query_selector("td.losses").inner_text().strip(),
        "ot_losses": row.query_selector("td.ot-losses").inner_text().strip(),
        "pct": row.query_selector("td.pct").inner_text().strip(),
        "gf": row.query_selector("td.gf").inner_text().strip(),
        "ga": row.query_selector("td.ga").inner_text().strip(),
        "diff": row.query_selector("td.diff").inner_text().strip(),
    }


def dataframe_preview(df: pd.DataFrame) -> str:
    """Render pandas' own HTML table for a real six-column projection."""
    table = df.loc[:, ["name", "year", "wins", "losses", "pct", "diff"]].head(6).to_html(index=True, border=0)
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>Pandas DataFrame output</title>
<style>body{{margin:0;background:#f4f1ea;color:#172b1a;font:15px Arial,sans-serif}}
header{{padding:19px 30px;border-bottom:1px solid #bcc9b8;display:flex;justify-content:space-between}}
header strong{{font-size:22px}}header span{{font-size:12px;font-weight:700;letter-spacing:.06em}}
main{{padding:19px 30px}}p{{font:14px Consolas,monospace;color:#29442c}}
table{{border-collapse:collapse;width:100%;background:white}}
th,td{{padding:8px 12px;text-align:left;border-bottom:1px solid #d7dfd3}}
th{{font-size:12px;background:#dce6d1}}td:first-child{{font-weight:700}}</style>
<header><strong>pandas.DataFrame</strong><span>IN-MEMORY PARSED ROWS</span></header>
<main><p>df.shape = {df.shape} &nbsp; · &nbsp; showing 6 of {df.shape[1]} columns</p>{table}</main></html>"""


def csv_preview(csv_text: str, rows: int, columns: int) -> str:
    """Render literal lines read from the written CSV, without mock records."""
    lines = csv_text.splitlines()[:6]
    content = "\n".join(f"{i:02d}  {line}" for i, line in enumerate(lines, 1))
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>Written CSV</title>
<style>body{{margin:0;background:#102316;color:#f4f1ea;font:15px Arial,sans-serif}}
header{{padding:19px 30px;border-bottom:1px solid #486449;display:flex;justify-content:space-between}}
header strong{{font-size:22px}}header span{{font-size:12px;font-weight:700;letter-spacing:.06em;color:#c7d6a9}}
main{{padding:18px 30px}}p{{font:14px Consolas,monospace;color:#c7d6a9}}
pre{{margin:18px 0 0;padding:16px;background:#1b3121;border:1px solid #486449;
font:14px/2 Consolas,monospace;white-space:pre;overflow:hidden}}</style>
<header><strong>hockey_teams.csv</strong><span>WRITTEN + READ BACK</span></header>
<main><p>{rows} rows · {columns} fields · exact file content, first 5 records</p>
<pre>{html.escape(content)}</pre></main></html>"""


def main() -> None:
    frames: list[Path] = []
    events: list[dict[str, str]] = []

    def record(page, label: str, code: str, raw_override: Image.Image | None = None) -> None:
        path = capture(page, len(frames) + 1, label, code, raw_override=raw_override)
        frames.append(path)
        events.append({"label": label, "code": code, "url": page.url, "frame": path.name})

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 900, "height": 361}, device_scale_factor=1)
        try:
            response = page.goto(SOURCE_URL, wait_until="domcontentloaded", timeout=30000)
            assert response and response.status == 200
            page.locator("tr.team").first.scroll_into_view_if_needed()
            page.evaluate("window.scrollBy(0, 40)")
            record(page, "Public source table", 'page.goto(".../forms/")')

            rows = page.query_selector_all("tr.team")
            assert len(rows) == 25, f"Expected first-page 25 rows, got {len(rows)}"
            teams = [parse_row(row) for row in rows]
            assert len(teams) == 25 and all(tuple(t.keys()) == FIELDS for t in teams)
            assert teams[0]["name"] == "Boston Bruins" and teams[0]["year"] == "1990"
            page.evaluate("""() => {
              document.querySelectorAll('tr.team').forEach((r,i) => {
                if (i < 3) r.style.background = '#e0efcf';
              });
            }""")
            selected_path = OUT / "selected-source.png"
            page.screenshot(path=str(selected_path))
            selected_and_parsed = parsed_stage(selected_path, teams[0], len(teams))
            record(page, "Select + parse 25 × 9", 'tr.team → td.* → dict', raw_override=selected_and_parsed)

            df = pd.DataFrame(teams, columns=FIELDS)
            assert df.shape == (25, 9) and df.iloc[0]["name"] == "Boston Bruins"
            dataframe_path = OUT / "hockey_dataframe_preview.html"
            dataframe_path.write_text(dataframe_preview(df), encoding="utf-8")
            page.goto(dataframe_path.as_uri(), wait_until="load")
            page.evaluate("window.scrollTo(0, 0)")
            record(page, "Pandas DataFrame 25 × 9", 'df = pd.DataFrame(teams)')

            buf = io.StringIO()
            df.to_csv(buf, index=False)
            csv_path = OUT / "hockey_teams.csv"
            csv_path.write_text(buf.getvalue(), encoding="utf-8", newline="")
            read_back = pd.read_csv(csv_path, keep_default_na=False)
            assert read_back.shape == (25, 9)
            assert str(read_back.iloc[0]["name"]) == "Boston Bruins"
            assert int(read_back.iloc[0]["wins"]) == 44
            preview_path = OUT / "hockey_teams_preview.html"
            preview_path.write_text(csv_preview(csv_path.read_text(encoding="utf-8"), *read_back.shape), encoding="utf-8")
            page.goto(preview_path.as_uri(), wait_until="load")
            page.evaluate("window.scrollTo(0, 0)")
            record(page, "CSV written + read back", 'df.to_csv() → pd.read_csv()')

            images = [Image.open(path).convert("RGB").quantize(colors=96, method=Image.Quantize.FASTOCTREE) for path in frames]
            gif_path = REPO / "src" / "images" / "hockey-scraping-dataframe-demo.gif"
            images[0].save(
                gif_path, save_all=True, append_images=images[1:],
                duration=[1450, 2100, 2100, 2500], loop=0, optimize=True, disposal=2,
            )
            report = {
                "source_repo": "https://github.com/fabri-lennart/Hockey-Teams-ELT-Pipeline",
                "source_main_sha": "ba9f0c2b8bb57b1e53b40191704553b1ff4f3548",
                "target": SOURCE_URL,
                "source_http_status": response.status,
                "first_page_rows": len(teams),
                "dataframe_shape": list(df.shape),
                "csv_shape": list(read_back.shape),
                "csv_columns": list(read_back.columns),
                "first_row": teams[0],
                "last_row": teams[-1],
                "csv_path": str(csv_path),
                "csv_sha256": hashlib.sha256(csv_path.read_bytes()).hexdigest(),
                "browser": browser.version,
                "captured_at_utc": datetime.now(timezone.utc).isoformat(),
                "cloud_stages_executed": False,
                "frames": events,
                "gif_path": str(gif_path),
                "gif_bytes": gif_path.stat().st_size,
            }
            (OUT / "run-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
            print(f"CSV: {read_back.shape[0]} rows x {read_back.shape[1]} fields; {csv_path}", flush=True)
            print(f"GIF: {gif_path} ({gif_path.stat().st_size} bytes)", flush=True)
        finally:
            browser.close()


if __name__ == "__main__":
    main()
