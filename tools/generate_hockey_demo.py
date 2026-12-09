"""Render an annotated walk through the public Hockey ``main.py`` flow.

The two source rows shown here are from the public sample site's first page
and were verified against the selectors used by ``scrape_teams``. Cloud stages
show code intent, not a recorded GCS or BigQuery run. No private data is used.

Run: python tools/generate_hockey_demo.py  (requires Pillow)
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src" / "images" / "hockey-pipeline-demo.gif"
W, H = 900, 500
FRAMES_PER_STAGE = 13
STAGES = 4

C = {
    "bg": "#102317",
    "panel": "#203929",
    "paper": "#F4F1EA",
    "leaf": "#C7D6A9",
    "bright": "#A7C883",
    "muted": "#ACC1AA",
    "ink": "#14271A",
    "line": "#557258",
    "line_paper": "#C8D5C4",
    "row": "#31553B",
    "faint": "#78957A",
}


def face(name: str, size: int):
    paths = (
        Path("C:/Windows/Fonts") / name,
        Path("/usr/share/fonts/truetype/dejavu") / ("DejaVuSansMono.ttf" if "consola" in name else "DejaVuSans.ttf"),
    )
    for path in paths:
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default()


F = {
    "title": face("segoeuib.ttf", 38),
    "head": face("segoeuib.ttf", 20),
    "body": face("segoeui.ttf", 17),
    "body_bold": face("segoeuib.ttf", 17),
    "small": face("segoeui.ttf", 14),
    "label": face("segoeuib.ttf", 13),
    "mono": face("consola.ttf", 15),
    "mono_small": face("consola.ttf", 13),
}


def text(d, xy, value, kind="body", color="paper", anchor=None):
    d.text(xy, value, font=F[kind], fill=C.get(color, color), anchor=anchor)


def rect(d, box, color, radius=6, outline=None):
    d.rounded_rectangle(
        box,
        radius=radius,
        fill=C.get(color, color),
        outline=C.get(outline, outline) if outline else None,
    )


def top(d, stage, tick):
    text(d, (40, 27), "WEB SCRAPING  /  VERIFIED PUBLIC SOURCE", "label", "leaf")
    rect(d, (698, 18, 860, 46), "#29442C", 14)
    text(d, (779, 33), "CODE WALKTHROUGH", "label", "leaf", "mm")
    text(d, (40, 59), "Scrape, parse, land, load", "title")

    labels = ((40, "01  READ HTML"), (250, "02  PARSE ROWS"), (460, "03  CSV + GCS"), (670, "04  BIGQUERY"))
    for index, (x, label) in enumerate(labels):
        active = index == stage
        text(d, (x, 127), label, "label", "paper" if active else "faint")
        d.line((x, 151, x + 185, 151), fill=C["line"], width=3)
        if index < stage:
            d.line((x, 151, x + 185, 151), fill=C["bright"], width=3)
        elif active:
            fraction = min(1.0, (tick + 1) / FRAMES_PER_STAGE)
            d.line((x, 151, x + int(185 * fraction), 151), fill=C["bright"], width=3)


def source_panel(d, stage, tick):
    rect(d, (40, 175, 435, 421), "paper", 8)
    text(d, (59, 193), "SOURCE  /  PUBLIC SAMPLE PAGE", "label", "ink")
    text(d, (59, 220), 'rows = page.query_selector_all("tr.team")', "mono_small", "ink")
    d.line((59, 250, 416, 250), fill=C["line_paper"], width=1)
    text(d, (61, 263), "name", "label", "#5E7A60")
    text(d, (288, 263), "year", "label", "#5E7A60")
    text(d, (356, 263), "W–L", "label", "#5E7A60")
    rows = (("Boston Bruins", "1990", "44–24"), ("Buffalo Sabres", "1990", "31–30"))
    for index, (name, year, record) in enumerate(rows):
        y = 300 + index * 46
        if stage in (0, 1) and tick // 6 == index:
            rect(d, (55, y - 5, 420, y + 29), "#DFEACF", 4)
        text(d, (61, y), name, "body", "ink")
        text(d, (288, y), year, "body", "ink")
        text(d, (356, y), record, "body", "ink")
    d.line((59, 391, 416, 391), fill=C["line_paper"], width=1)
    text(d, (59, 399), "First page: 25 rows  ·  2 shown", "small", "#5E7A60")


def right_panel(d, stage):
    rect(d, (452, 175, 860, 421), "panel", 8, "line")
    if stage == 0:
        text(d, (472, 194), "01  /  scrape_teams()", "label", "leaf")
        text(d, (472, 228), "Select the first HTML table", "head")
        d.line((472, 266, 840, 266), fill=C["line"], width=1)
        text(d, (474, 281), 'page.goto(".../pages/forms/")', "mono", "paper")
        text(d, (474, 316), 'query_selector_all("tr.team")', "mono", "paper")
        rect(d, (472, 365, 840, 405), "row", 4)
        text(d, (486, 375), "No pagination in main.py", "mono", "leaf")
    elif stage == 1:
        text(d, (472, 194), "02  /  scrape_teams()", "label", "leaf")
        text(d, (472, 228), "Parse cells into records", "head")
        d.line((472, 266, 840, 266), fill=C["line"], width=1)
        text(d, (474, 281), '"name": "Boston Bruins"', "mono", "paper")
        text(d, (474, 316), '"year": "1990", "wins": "44"', "mono", "paper")
        text(d, (474, 350), '"losses": "24", ...', "mono", "paper")
        rect(d, (472, 382, 840, 408), "row", 4)
        text(d, (484, 387), "9 fields per team  →  list[dict]", "mono_small", "leaf")
    elif stage == 2:
        text(d, (472, 194), "03  /  save_to_gcs()", "label", "leaf")
        text(d, (472, 228), "Serialize and land the CSV", "head")
        d.line((472, 266, 840, 266), fill=C["line"], width=1)
        text(d, (474, 281), "pd.DataFrame(teams)", "mono", "paper")
        text(d, (474, 315), "df.to_csv(buffer, index=False)", "mono", "paper")
        text(d, (474, 349), "blob.upload_from_string(...)", "mono", "paper")
        rect(d, (472, 382, 840, 408), "row", 4)
        text(d, (484, 387), "gs://hockey_teams/hockey_teams.csv", "mono_small", "leaf")
    else:
        text(d, (472, 194), "04  /  load_to_bigquery()", "label", "leaf")
        text(d, (472, 228), "Load the raw table", "head")
        d.line((472, 266, 840, 266), fill=C["line"], width=1)
        text(d, (474, 281), "load_table_from_uri(gcs_uri)", "mono", "paper")
        text(d, (474, 315), "CSV · skip header · autodetect", "mono", "paper")
        rect(d, (472, 351, 840, 385), "row", 4)
        text(d, (485, 360), "WRITE_TRUNCATE", "mono", "leaf")
        text(d, (474, 395), "hockey.raw_teams  ·  code path", "mono_small", "muted")


def render(index):
    stage, tick = divmod(index, FRAMES_PER_STAGE)
    im = Image.new("RGB", (W, H), C["bg"])
    d = ImageDraw.Draw(im)
    top(d, stage, tick)
    source_panel(d, stage, tick)
    right_panel(d, stage)
    text(d, (40, 452), "Verified source rows  ·  cloud steps from code, not a live run", "small", "muted")
    text(d, (860, 452), f"{stage + 1:02d} / 04 STEPS", "mono_small", "leaf", "ra")
    return im


def main():
    frames = [render(i) for i in range(FRAMES_PER_STAGE * STAGES)]
    palette = frames[-1].quantize(colors=80)
    indexed = [frame.quantize(palette=palette) for frame in frames]
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    indexed[0].save(
        OUTPUT,
        save_all=True,
        append_images=indexed[1:],
        duration=130,
        loop=0,
        optimize=True,
        disposal=2,
    )
    size = OUTPUT.stat().st_size
    if size >= 2_000_000:
        raise RuntimeError(f"GIF exceeds 2 MB: {size:,} bytes")
    print(f"Generated {OUTPUT} ({size:,} bytes)")


if __name__ == "__main__":
    main()
