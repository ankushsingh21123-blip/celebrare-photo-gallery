"""Exercise the production bundle at its Pages subpath using local photo fixtures."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright, expect


DIST = Path(__file__).resolve().parents[1] / "dist"
ROOT = "/celebrare-photo-gallery/"
KEY = "photo-gallery-favourites"


def check(browser, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(3500)
    request_count = 0

    def serve(route):
        nonlocal request_count
        url = urlparse(route.request.url)
        if url.hostname == "gallery.test" and url.path.startswith(ROOT):
            asset = (DIST / (url.path[len(ROOT):] or "index.html")).resolve()
            if DIST in asset.parents and asset.is_file():
                return route.fulfill(path=asset)
        if url.hostname == "picsum.photos" and url.path == "/v2/list":
            request_count += 1
            if request_count == 2:
                return route.fulfill(status=503)
            return route.fulfill(json=[{"id": "10", "author": "Sky Study"},
                                       {"id": "11", "author": "Park Study"}])
        if url.hostname == "picsum.photos" and url.path.startswith("/id/"):
            return route.fulfill(path=DIST / "favicon.svg")
        return route.abort()

    page.route("**/*", serve)
    page.goto("https://gallery.test" + ROOT)
    search = page.get_by_role("searchbox")
    expect(search).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth") <= width
    search.fill(" skY ")
    expect(page.get_by_role("article")).to_have_count(1)
    page.keyboard.press("Tab")
    heart = page.get_by_role("article").get_by_role("button").first
    expect(heart).to_be_focused()
    page.keyboard.press("Space")
    expect(heart).to_have_attribute("aria-pressed", "true")
    page.reload()
    retry = page.get_by_role("button", name="Try again")
    expect(retry).to_be_visible()
    assert page.evaluate("key => localStorage.getItem(key)", KEY) == '["10"]'
    retry.focus()
    page.keyboard.press("Enter")
    expect(heart).to_have_attribute("aria-pressed", "true")
    page.reload()
    expect(heart).to_have_attribute("aria-pressed", "true")
    heart.focus()
    page.keyboard.press("Enter")
    expect(heart).to_have_attribute("aria-pressed", "false")
    page.reload()
    expect(heart).to_have_attribute("aria-pressed", "false")
    page.evaluate("""() => {
        Storage.prototype.setItem = () => { throw new DOMException('Blocked', 'SecurityError'); };
    }""")
    heart.focus()
    page.keyboard.press("Space")
    expect(heart).to_have_attribute("aria-pressed", "true")
    expect(page.get_by_role("status")).to_contain_text("in this tab only")
    page.reload()
    expect(heart).to_have_attribute("aria-pressed", "false")
    assert not errors, errors
    page.close()
    print(f"{width}px: search, keyboard, failed reload, retry and removal passed")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome")
        for width in [320, 390, 1280]:
            check(browser, width)
        browser.close()
