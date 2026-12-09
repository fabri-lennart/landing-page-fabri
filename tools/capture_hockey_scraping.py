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


def capture(page, index: int, label: str, code: str) -> Path:
    raw_path = OUT / f"{index:02d}-raw.png"
    page.screenshot(path=str(raw_path))
    raw = Image.open(raw_path).convert("RGB")
    browser = ImageOps.pad(raw, (900, 426), color="#ffffff", method=Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (900, 500), FOREST)
    canvas.paste(browser, (0, 32))
    draw = ImageDraw.Draw(canvas)
    draw.text((18, 8), "WEB SCRAPING / REAL RUN", font=font("arialbd.ttf", 12), fill=PAPER)
    draw.text((882, 8), "PLAYWRIGHT / PUBLIC HOCKEY TABLE", font=font("arial.ttf", 11), fill=LEAF, anchor="ra")
    draw.rectangle((0, 458, 900, 500), fill=FOREST)
    draw.text((18, 468), f"{index:02d} / {label.upper()}", font=font("arialbd.ttf", 13), fill=LEAF)
    draw.text((882, 468), code, font=font("consola.ttf", 12), fill=PAPER, anchor="ra")
    path = OUT / f"{index:02d}-frame.png"
    canvas.save(path, optimize=True)
    print(f"{index:02d} {label}: {page.url}", flush=True)
    return path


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


def csv_preview(df: pd.DataFrame) -> str:
    # A browser-rendered view of values read back from the written CSV.
    visible = ("name", "year", "wins", "losses", "pct", "diff")
    cells = []
    for row in df.head(8).to_dict(orient="records"):
        tds = "".join(f"<td>{html.escape(str(row[key]))}</td>" for key in visible)
        cells.append(f"<tr>{tds}</tr>")
    ths = "".join(f"<th>{key.upper()}</th>" for key in visible)
    return f"""<!doctype html><html lang="en"><meta charset="utf-8"><title>Local CSV preview</title>
<style>body{{margin:0;background:#f4f1ea;color:#172b1a;font:15px Arial,sans-serif}}
header{{padding:20px 30px;border-bottom:1px solid #bcc9b8;display:flex;justify-content:space-between}}
header strong{{font-size:22px}}header span{{font-size:12px;font-weight:700;letter-spacing:.06em}}
main{{padding:20px 30px}}p{{font-size:13px;color:#5b6258}}
table{{border-collapse:collapse;width:100%;background:white}}
th,td{{padding:10px 12px;text-align:left;border-bottom:1px solid #d7dfd3}}
th{{font-size:11px;background:#dce6d1;letter-spacing:.04em}}
td:first-child{{font-weight:700}}</style>
<header><strong>hockey_teams.csv</strong><span>LOCAL OUTPUT / VERIFIED</span></header>
<main><p>{len(df)} rows · {len(df.columns)} fields · previewing 6 columns from the written CSV</p>
<table><thead><tr>{ths}</tr></thead><tbody>{''.join(cells)}</tbody></table></main></html>"""


def main() -> None:
    frames: list[Path] = []
    events: list[dict[str, str]] = []

    def record(page, label: str, code: str) -> None:
        path = capture(page, len(frames) + 1, label, code)
        frames.append(path)
        events.append({"label": label, "code": code, "url": page.url, "frame": path.name})

    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 900, "height": 426}, device_scale_factor=1)
        try:
            response = page.goto(SOURCE_URL, wait_until="domcontentloaded", timeout=30000)
            assert response and response.status == 200
            page.locator("tr.team").first.scroll_into_view_if_needed()
            record(page, "Read public table", 'page.goto(".../forms/")')

            rows = page.query_selector_all("tr.team")
            assert len(rows) == 25, f"Expected first-page 25 rows, got {len(rows)}"
            page.evaluate("""() => {
              document.querySelectorAll('tr.team').forEach((r,i) => {
                if (i < 5) r.style.background = '#e0efcf';
              });
            }""")
            record(page, "Select 25 DOM rows", 'query_selector_all("tr.team")')

            teams = [parse_row(row) for row in rows]
            assert len(teams) == 25 and all(tuple(t.keys()) == FIELDS for t in teams)
            assert teams[0]["name"] == "Boston Bruins" and teams[0]["year"] == "1990"
            page.evaluate("""() => {
              const r=document.querySelector('tr.team');
              r.style.outline='3px solid #6a7f30';
              r.querySelectorAll('td').forEach(c=>c.style.fontWeight='700');
            }""")
            record(page, "Parse 9 fields per row", 'row.query_selector("td.name") ...')

            df = pd.DataFrame(teams, columns=FIELDS)
            buf = io.StringIO()
            df.to_csv(buf, index=False)
            csv_path = OUT / "hockey_teams.csv"
            csv_path.write_text(buf.getvalue(), encoding="utf-8", newline="")
            read_back = pd.read_csv(csv_path, keep_default_na=False)
            assert read_back.shape == (25, 9)
            assert str(read_back.iloc[0]["name"]) == "Boston Bruins"
            assert int(read_back.iloc[0]["wins"]) == 44
            preview_path = OUT / "hockey_teams_preview.html"
            preview_path.write_text(csv_preview(read_back), encoding="utf-8")
            page.goto(preview_path.as_uri(), wait_until="load")
            page.evaluate("window.scrollTo(0, 0)")
            record(page, "Write and read CSV", 'pd.DataFrame(teams).to_csv(...)')

            images = [Image.open(path).convert("RGB").quantize(colors=96, method=Image.Quantize.FASTOCTREE) for path in frames]
            gif_path = REPO / "src" / "images" / "hockey-scraping-real-demo.gif"
            images[0].save(
                gif_path, save_all=True, append_images=images[1:],
                duration=[1300, 1300, 1500, 2300], loop=0, optimize=True, disposal=2,
            )
            report = {
                "source_repo": "https://github.com/fabri-lennart/Hockey-Teams-ELT-Pipeline",
                "source_main_sha": "ba9f0c2b8bb57b1e53b40191704553b1ff4f3548",
                "target": SOURCE_URL,
                "source_http_status": response.status,
                "first_page_rows": len(teams),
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
