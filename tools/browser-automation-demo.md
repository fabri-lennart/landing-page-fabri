# Browser automation demo: provenance and reproduction

`src/images/browser-automation-wide-demo.gif` is a 900 × 435 animated capture of
**real browser states** from a Python + Helium run in headless Microsoft Edge
against [SauceDemo](https://www.saucedemo.com/), a public automation practice
site. The GIF contains seven WebDriver screenshots after executed actions,
with a small branded caption bar. It is not AI-generated artwork, and it is
not continuous screen video. The wide version uses the seven raw screenshots
from the earlier verified run, cropped at their native pixels to match the
first portfolio case's ~2.07:1 frame. No non-uniform scaling or new browser
actions were used in that reframe. `tools/.browser-automation-capture/wide-run-report.json`
records the raw screenshot hashes and the new GIF hash.

## Relation to Fabricio's public repository

- Source: [web-automation/main.py](https://github.com/fabri-lennart/web-automation/blob/master/main.py), blob SHA `eb9a2adb98b2d6675c2223f2d12cb71964e52178`.
- The original uses Helium with Chrome to open a configured event site, click
  **Filters**, switch between **PAST EVENTS** and **COMING EVENTS**, and enter
  `code quality` in Search. The committed `config.ini` is a placeholder. The
  original code has no assertions proving the resulting page state.
- `capture_browser_automation.py` keeps the Python + Helium technique, but
  changes the target and actions to SauceDemo and uses headless Edge because
  Chrome was unavailable on the capture computer. It opens the site, types
  SauceDemo's published demo credentials, logs in, selects ascending price,
  adds Sauce Labs Onesie, and opens the cart. It checks the first sorted item,
  the cart badge count, and the cart item name. These assertions belong to
  the **adapted capture script**, not the original repository.

Portfolio copy must call this an **adapted Helium browser automation demo**.
It must not claim the public repo already contains the SauceDemo flow, that
the original event site was verified, or that this is a data pipeline.

## Reproduce on Windows

Requires Python 3.12+, Microsoft Edge, Helium, Selenium, Pillow, and network
access to SauceDemo. From the repository root:

```powershell
python -m pip install -r tools\browser-automation-requirements.txt
$env:SE_CACHE_PATH = "$PWD\.selenium-cache"
python tools\capture_browser_automation.py
```

Selenium Manager downloads the matching EdgeDriver once and caches it under
`SE_CACHE_PATH`. Edge is launched headless. The command writes the GIF to
`src/images/browser-automation-wide-demo.gif`, and local raw/annotated PNG frames
plus `run-report.json` to `tools/.browser-automation-capture/`. Do not stage
that local capture folder or the Selenium cache. The report records the
executed steps, URLs, browser version, assertions and capture time. If the raw
screenshots from a prior run are present locally, `python
tools\capture_browser_automation.py --reframe-existing` rebuilds only the wide
GIF without a network request; it records that no new action was run.
