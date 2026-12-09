"""Capture an actual Helium browser run on SauceDemo, using headless Edge.

This adapts Fabricio's web-automation/main.py to a public demo site because
the repository's config.ini contains only a placeholder URL. The original
event Filters / PAST EVENTS / COMING EVENTS / Search interactions are not
represented as having run here. All GIF frames come from WebDriver screenshots
after real Helium actions; no page or result is fabricated.
"""

from __future__ import annotations

import json
import time
from datetime import datetime, timezone
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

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


def font(name: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(f"C:/Windows/Fonts/{name}", size)


def frame_from_browser(driver: webdriver.Edge, index: int, label: str, code: str) -> Path:
    raw_path = OUT / f"{index:02d}-raw.png"
    driver.save_screenshot(str(raw_path))
    raw = Image.open(raw_path).convert("RGB")
    # 900 x 426 real browser pixels, letterboxed if Edge's viewport differs.
    browser = ImageOps.pad(raw, (900, 426), color="#ffffff", method=Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", (900, 500), FOREST)
    canvas.paste(browser, (0, 32))
    draw = ImageDraw.Draw(canvas)
    draw.text((18, 8), "BROWSER AUTOMATION", font=font("arialbd.ttf", 12), fill=PAPER)
    draw.text((882, 8), "PYTHON + HELIUM / SAUCEDEMO", font=font("arial.ttf", 11), fill=LEAF, anchor="ra")
    draw.rectangle((0, 458, 900, 500), fill=FOREST)
    draw.text((18, 468), f"{index:02d} / {label.upper()}", font=font("arialbd.ttf", 13), fill=LEAF)
    draw.text((882, 468), code, font=font("consola.ttf", 12), fill=PAPER, anchor="ra")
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
        gif_path = REPO / "src" / "images" / "browser-automation-demo.gif"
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
    main()
