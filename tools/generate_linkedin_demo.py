"""Render an illustrative walkthrough of the public LinkedIn parser's real steps.

The source code reads ``page.locator('body').inner_text()``, recognizes
locale-specific demographic headings and percentage lines, builds Pandas rows,
and hands the table to KNIME. Labels are translated to English for this
illustration; names and percentages are fictional examples.
No account, browser, network, or LinkedIn API is accessed by this generator.

Run: python tools/generate_linkedin_demo.py  (requires Pillow)
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "src" / "images" / "linkedin-analytics-demo.gif"
W, H = 900, 500
FRAMES_PER_STAGE = 11
STAGES = 4

SAMPLE = (
    ("Job title", "Data Engineer", "31%"),
    ("Job title", "Analytics Lead", "24%"),
    ("Location", "Sao Paulo", "42%"),
    ("Location", "Remote", "13%"),
)

RAW_LINES = (
    "Job title",
    "Data Engineer",
    "31%",
    "Analytics Lead",
    "24%",
    "Location",
    "Sao Paulo",
    "42%",
    "Remote",
    "13%",
)

C = {
    "bg": "#102317",
    "bg_soft": "#1D3525",
    "paper": "#F4F1EA",
    "ink": "#14271A",
    "leaf": "#C7D6A9",
    "bright": "#A7C883",
    "muted": "#ACC1AA",
    "line": "#557258",
    "paper_line": "#C8D5C4",
    "highlight": "#DBEAC8",
    "quiet": "#78957A",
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
    "title": face("segoeuib.ttf", 37),
    "head": face("segoeuib.ttf", 19),
    "body": face("segoeui.ttf", 16),
    "small": face("segoeui.ttf", 13),
    "label": face("segoeuib.ttf", 12),
    "mono": face("consola.ttf", 15),
    "mono_small": face("consola.ttf", 14),
}


def text(d, xy, value, kind="body", color="paper", anchor=None):
    d.text(xy, value, font=F[kind], fill=C.get(color, color), anchor=anchor)


def rect(d, box, color, radius=5, outline=None):
    d.rounded_rectangle(
        box,
        radius=radius,
        fill=C.get(color, color),
        outline=C.get(outline, outline) if outline else None,
    )


def heading(d, stage, tick):
    text(d, (40, 24), "BROWSER TEXT  /  PYTHON PARSER", "label", "leaf")
    text(d, (860, 24), "FICTIONAL EXAMPLE VALUES", "label", "leaf", "ra")
    text(d, (40, 54), "From page text to a KNIME table", "title")

    labels = (
        (40, "01 READ VISIBLE TEXT"),
        (247, "02 MATCH SECTION + PERCENT"),
        (454, "03 BUILD DATED ROWS"),
        (661, "04 KNIME TABLE"),
    )
    for index, (x, label) in enumerate(labels):
        text(d, (x, 123), label, "label", "paper" if index == stage else "quiet")
        d.line((x, 148, x + 181, 148), fill=C["line"], width=3)
        if index < stage:
            d.line((x, 148, x + 181, 148), fill=C["bright"], width=3)
        elif index == stage:
            fraction = (tick + 1) / FRAMES_PER_STAGE
            d.line((x, 148, x + int(181 * fraction), 148), fill=C["bright"], width=3)


def source(d, stage, tick):
    rect(d, (40, 170, 410, 427), "paper", 7)
    text(d, (57, 187), "RAW VISIBLE PAGE TEXT", "label", "ink")
    text(d, (57, 208), 'body.inner_text()  /  sample excerpt', "mono_small", "#627B62")
    d.line((57, 232, 393, 232), fill=C["paper_line"], width=1)

    if stage == 0:
        selected = (min(9, tick),)
    elif stage == 1:
        pairs = ((0, 1, 2), (0, 3, 4), (5, 6, 7), (5, 8, 9))
        selected = pairs[min(3, tick // 3)]
    elif stage == 2:
        selected = (2, 4, 7, 9)
    else:
        selected = ()

    for index, line in enumerate(RAW_LINES):
        y = 241 + index * 17
        if index in selected:
            rect(d, (54, y - 2, 395, y + 16), "highlight", 3)
        text(d, (58, y), f"{index + 1:02d}", "mono_small", "#7C987E")
        text(d, (93, y), line, "mono_small", "ink")
    d.line((57, 414, 393, 414), fill=C["paper_line"], width=1)


def code_line(d, y, value, color="paper"):
    text(d, (450, y), value, "mono_small", color)


def stage_capture(d):
    text(d, (450, 185), "Read visible text", "head")
    d.line((450, 219, 860, 219), fill=C["line"], width=1)
    code_line(d, 240, 'body_text = page.locator("body").inner_text()')
    code_line(d, 275, 'lines = body_text.split("\\n")')
    text(d, (450, 326), "This is visible page text, not an API response.", "body", "muted")
    text(d, (450, 357), "Source labels translated for this example.", "small", "muted")
    text(d, (450, 382), "The published parser matches locale headings.", "small", "leaf")


def stage_parse(d, tick):
    text(d, (450, 185), "Match section + percent", "head")
    d.line((450, 219, 860, 219), fill=C["line"], width=1)
    code_line(d, 239, "if line matches a section heading:")
    code_line(d, 263, "    current_section = line", "leaf")
    code_line(d, 305, 'if "%" in line and current_section:')
    code_line(d, 329, "    name = lines[i - 1].strip()", "leaf")
    code_line(d, 353, "    rows.append({...})", "leaf")
    match = SAMPLE[min(3, tick // 3)]
    text(d, (450, 392), f"Matched: {match[0]}  /  {match[1]}  /  {match[2]}", "small", "muted")


def stage_rows(d, tick):
    text(d, (450, 185), "Build dated rows", "head")
    d.line((450, 219, 860, 219), fill=C["line"], width=1)
    code_line(d, 238, "df = pd.DataFrame(rows)", "leaf")
    text(d, (450, 268), "Each row includes extraction_date = datetime.now().", "small", "muted")
    rect(d, (450, 296, 860, 321), "bg_soft", 4)
    text(d, (460, 302), "section", "mono_small", "leaf")
    text(d, (550, 302), "name", "mono_small", "leaf")
    text(d, (730, 302), "%", "mono_small", "leaf", "ra")
    text(d, (848, 302), "date", "mono_small", "leaf", "ra")
    visible = min(4, (tick // 2) + 1)
    for index, (section, name, percentage) in enumerate(SAMPLE):
        y = 326 + index * 23
        if index < visible:
            text(d, (460, y), section, "small")
            text(d, (550, y), name, "small")
            text(d, (730, y), percentage, "small", "paper", "ra")
            text(d, (848, y), "2026-12-09", "small", "paper", "ra")
        d.line((450, y + 20, 860, y + 20), fill=C["line"], width=1)


def stage_knime(d):
    text(d, (450, 185), "KNIME table", "head")
    d.line((450, 219, 860, 219), fill=C["line"], width=1)
    code_line(d, 240, "knio.output_tables[0] =", "leaf")
    code_line(d, 264, "    knio.Table.from_pandas(df)", "leaf")
    rect(d, (450, 320, 860, 405), "bg_soft", 5, "line")
    text(d, (468, 336), "OUTPUT CONTRACT", "label", "leaf")
    text(d, (468, 363), "KNIME table · 4 sample rows", "body")
    text(d, (468, 386), "section  /  name  /  percentage  /  date", "mono_small", "muted")


def render(index):
    stage, tick = divmod(index, FRAMES_PER_STAGE)
    im = Image.new("RGB", (W, H), C["bg"])
    d = ImageDraw.Draw(im)
    heading(d, stage, tick)
    source(d, stage, tick)
    if stage == 0:
        stage_capture(d)
    elif stage == 1:
        stage_parse(d, tick)
    elif stage == 2:
        stage_rows(d, tick)
    else:
        stage_knime(d)
    text(d, (40, 453), "Translated sample labels · fictional values · no account data", "small", "muted")
    text(d, (860, 453), f"{stage + 1:02d} / 04 STEPS", "mono_small", "leaf", "ra")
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
        duration=140,
        loop=0,
        optimize=True,
        disposal=2,
    )
    size = OUTPUT.stat().st_size
    if size > 2_000_000:
        raise RuntimeError(f"GIF exceeds 2 MB: {size:,} bytes")
    print(f"Generated {OUTPUT} ({size:,} bytes)")


if __name__ == "__main__":
    main()
