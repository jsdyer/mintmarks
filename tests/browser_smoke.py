from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
import threading, os

root = Path(__file__).resolve().parents[1]
server = ThreadingHTTPServer(
    ("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root / "dist")
)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{server.server_port}/"
shots = root / "browser-checks"
shots.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    for width in (350, 1240):
        p = b.new_page(viewport=dict(width=width, height=900))
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.route(
            "**/assets/*",
            lambda r: r.fulfill(body="", content_type="application/javascript"),
        )
        p.goto(base)
        assert "459,000" in p.inner_text("#number")
        p.click("#answers button:nth-child(2)")
        assert "Right" in p.inner_text("#result")
        p.click("#switch")
        p.select_option("#year", "2020")
        assert p.locator("#bars button:disabled").count() == 1
        p.select_option("#kind", "200")
        p.select_option("#year", "1996")
        assert "375,483,000" in p.inner_text("#number")
        assert p.input_value("#q") == "Canada 2 dollars 1996"
        p.select_option("#kind", "25")
        p.select_option("#year", "2020")
        p.reload()
        assert p.input_value("#year") == "2020"
        p.route(
            "**/api/mintmarks/search",
            lambda r: r.fulfill(
                content_type="text/html",
                headers={"Access-Control-Allow-Origin": "*"},
                body='<a data-n="123">N#123 · Test</a>',
            ),
        )
        p.click("#lookup button")
        p.wait_for_selector("#results a")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
        assert not errors, errors
        p.screenshot(path=shots / f"{width}.png")
    b.close()
server.shutdown()
