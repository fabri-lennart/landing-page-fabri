"""Capture an actual Helium browser run on SauceDemo, using headless Edge.

This adapts Fabricio's web-automation/main.py to a public demo site because
the repository's config.ini contains only a placeholder URL. The original
event Filters / PAST EVENTS / COMING EVENTS / Search interactions are not
represented as having run here. All GIF frames come from WebDriver screenshots
after real Helium actions; no page or result is fabricated.
"""

from __future__ import annotations

import json
import hashlib
import sys
import time
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
REPO = HERE.parent

from helium import S, click, go_to, select, set_driver, write
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.edge.options import Options
from selenium.webdriver.support.ui import WebDriverWait

URL = "https://www.saucedemo.com/"
OUT = HERE / ".browser-automation-capture"
OUT.mkdir(exist_ok=True)

FOREST = "#172B1A"
PAPER = "#F4F1EA"
LEAF = "#C7D6A9"
VIEWPORT = (900, 458)
FRAME = (900, 435)
GIF_NAME = "browser-automation-wide-demo.gif"


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(f"C:/Windows/Fonts/{name}", size)


def frame_from_browser(driver: webdriver.Edge, index: int, label: str, code: str) -> Path:
    raw_path = OUT / f"{index:02d}-raw.png"
    driver.save_screenshot(str(raw_path))
    return frame_from_raw(raw_path, index, label, code)


def frame_from_raw(raw_path: Path, index: int, label: str, code: str) -> Path:
    raw = Image.open(raw_path).convert("RGB")
    # Preserve native pixels: crop the real 900 x 458 screenshot to a wide
    # 900 x 361 window, then frame it in the same ~2.07:1 format as case 01.
    if raw.size != VIEWPORT:
        raise RuntimeError(f"Expected browser screenshot {VIEWPORT}, got {raw.size}")
    top = 15 if index in (4, 5, 6) else 0
    browser = raw.crop((0, top, 900, top + 361))
    canvas = Image.new("RGB", FRAME, FOREST)
    canvas.paste(browser, (0, 32))
    draw = ImageDraw.Draw(canvas)
    draw.text((18, 8), "BROWSER AUTOMATION", font=font("arialbd.ttf", 12), fill=PAPER)
    draw.text((882, 8), "PYTHON + HELIUM / SAUCEDEMO", font=font("arial.ttf", 11), fill=LEAF, anchor="ra")
    draw.rectangle((0, 393, 900, 435), fill=FOREST)
    draw.text((18, 403), f"{index:02d} / {label.upper()}", font=font("arialbd.ttf", 13), fill=LEAF)
    draw.text((882, 403), code, font=font("consola.ttf", 12), fill=PAPER, anchor="ra")
    path = OUT / f"{index:02d}-frame.png"
    canvas.save(path, optimize=True)
    return path


def main() -> None:
    options = Options()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=926,598")
    options.add_argument("--force-device-scale-factor=1")
    options.add_argument("--disable-notifications")
    driver = webdriver.Edge(options=options)
    driver.set_window_size(926, 598)
    inner = driver.execute_script("return [window.innerWidth, window.innerHeight]")
    if tuple(inner) != VIEWPORT:
        driver.set_window_size(926 + VIEWPORT[0] - inner[0], 598 + VIEWPORT[1] - inner[1])
    assert tuple(driver.execute_script("return [window.innerWidth, window.innerHeight]")) == VIEWPORT
    set_driver(driver)
    frames: list[Path] = []
    steps: list[dict[str, str]] = []

    def record(label: str, code: str) -> None:
        time.sleep(0.25)
        path = frame_from_browser(driver, len(frames) + 1, label, code)
        frames.append(path)
        steps.append({"label": label, "code": code, "url": driver.current_url, "frame": path.name})
        print(f"{len(frames):02d} {label}: {driver.current_url}", flush=True)

    try:
        go_to(URL)
        WebDriverWait(driver, 15).until(lambda d: d.find_element(By.ID, "user-name"))
        record("Open public demo", 'go_to("saucedemo.com")')

        write("standard_user", into="Username")
        record("Enter demo user", 'write("standard_user", into="Username")')

        write("secret_sauce", into="Password")
        record("Enter demo password", 'write("••••••••", into="Password")')

        click("Login")
        WebDriverWait(driver, 15).until(lambda d: d.find_element(By.CLASS_NAME, "inventory_list"))
        record("Open inventory", 'click("Login")')

        select("Name (A to Z)", "Price (low to high)")
        WebDriverWait(driver, 10).until(
            lambda d: d.find_element(By.CSS_SELECTOR, ".inventory_item_name").text == "Sauce Labs Onesie"
        )
        record("Sort products", 'select("Price (low to high)")')

        click(S("#add-to-cart-sauce-labs-onesie"))
        WebDriverWait(driver, 10).until(
            lambda d: d.find_element(By.CSS_SELECTOR, ".shopping_cart_badge").text == "1"
        )
        record("Add one item", 'click("Add to cart")')

        click(S(".shopping_cart_link"))
        WebDriverWait(driver, 10).until(lambda d: "cart.html" in d.current_url)
        assert "Sauce Labs Onesie" in driver.find_element(By.TAG_NAME, "body").text
        record("Verify cart", 'assert cart contains "Sauce Labs Onesie"')

        images = [Image.open(path).convert("RGB").quantize(colors=96, method=Image.Quantize.FASTOCTREE) for path in frames]
        gif_path = REPO / "src" / "images" / GIF_NAME
        images[0].save(
            gif_path,
            save_all=True,
            append_images=images[1:],
            duration=[850, 700, 700, 950, 950, 950, 1250],
            loop=0,
            optimize=True,
            disposal=2,
        )
        report = {
            "source_repo": "https://github.com/fabri-lennart/web-automation",
            "source_main_sha": "eb9a2adb98b2d6675c2223f2d12cb71964e52178",
            "adaptation": "Same Python + Helium browser-automation approach, public SauceDemo target, headless Edge instead of Chrome, login/sort/cart actions instead of event filters/search, added result assertions and screenshot capture.",
            "target": URL,
            "captured_at_utc": datetime.now(timezone.utc).isoformat(),
            "browser": driver.capabilities.get("browserName"),
            "browser_version": driver.capabilities.get("browserVersion"),
            "headless": True,
            "verified": "Inventory loaded; low-to-high first item Sauce Labs Onesie; cart badge 1; cart page contains Sauce Labs Onesie.",
            "steps": steps,
            "gif": str(gif_path),
            "gif_bytes": gif_path.stat().st_size,
        }
        (OUT / "run-report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
        print(f"GIF: {gif_path} ({gif_path.stat().st_size} bytes)", flush=True)
    finally:
        driver.quit()


if __name__ == "__main__":
    if sys.argv[1:] == ["--reframe-existing"]:
        report = json.loads((OUT / "run-report.json").read_text(encoding="utf-8"))
        frames = [
            frame_from_raw(OUT / f"{i:02d}-raw.png", i, step["label"], step["code"])
            for i, step in enumerate(report["steps"], start=1)
        ]
        assert len(frames) == 7
        images = [Image.open(path).convert("RGB").quantize(colors=96, method=Image.Quantize.FASTOCTREE) for path in frames]
        gif_path = REPO / "src" / "images" / GIF_NAME
        images[0].save(
            gif_path, save_all=True, append_images=images[1:],
            duration=[850, 700, 700, 950, 950, 950, 1250],
            loop=0, optimize=True, disposal=2,
        )
        (OUT / "wide-run-report.json").write_text(json.dumps({
            "source": "Existing seven WebDriver screenshots from the verified SauceDemo run",
            "source_report": "run-report.json",
            "source_captured_at_utc": report["captured_at_utc"],
            "reframed_at_utc": datetime.now(timezone.utc).isoformat(),
            "new_browser_action_executed": False,
            "raw_screenshot_sha256": {f"{i:02d}": hashlib.sha256((OUT / f"{i:02d}-raw.png").read_bytes()).hexdigest() for i in range(1, 8)},
            "gif": str(gif_path), "gif_size": list(FRAME),
            "gif_sha256": hashlib.sha256(gif_path.read_bytes()).hexdigest(),
        }, indent=2), encoding="utf-8")
        print(f"Reframed prior real capture: {gif_path} ({gif_path.stat().st_size} bytes)")
    else:
        main()
