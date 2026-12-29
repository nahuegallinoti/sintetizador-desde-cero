"""Prueba de resaltados persistentes, con Chrome y Playwright."""
from pathlib import Path
from playwright.sync_api import sync_playwright

def run(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, has_touch=True)
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("https://fonts.**/*", lambda route: route.fulfill(status=200, content_type="text/css", body=""))
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri()+"#leccion-1-1")
    page.locator(".step .tx p").first.wait_for()
    expected = page.evaluate("""() => {
      const p=$$('.step .tx p').slice(0,2);
      const r=document.createRange();r.setStart(p[0],0);r.setEnd(p.at(-1),p.at(-1).childNodes.length);
      getSelection().removeAllRanges();getSelection().addRange(r);
      return p.map(e=>e.textContent.trim()).join(' ');
    }""")
    page.locator(".highlight-tools [data-color=yellow]").tap()
    assert page.evaluate("S.highlights.length") == 1
    assert page.evaluate("S.highlights[0].parts.map(p=>p.quote).join(' ')") == expected
    assert page.locator("mark.saved-highlight").count() > 0
    assert page.evaluate("document.body.scrollWidth <= innerWidth")
    page.reload()
    page.locator("mark.saved-highlight").first.wait_for()
    assert page.evaluate("S.highlights.length") == 1
    mark = page.locator("mark.saved-highlight:not(.tm *)").first
    mark.click()
    page.locator(".highlight-tools [data-color=blue]").click()
    assert page.evaluate("S.highlights[0].color") == "blue"
    assert page.locator("mark.saved-highlight[data-color=blue]").count() > 0
    page.locator("#highlight-count").click()
    page.locator(".highlight-card").wait_for()
    page.locator(".highlight-filter input").fill("no existe este texto")
    assert page.locator(".highlight-card").count() == 0
    page.locator(".highlight-filter input").fill("")
    page.locator(".highlight-filter select").select_option("yellow")
    assert page.locator(".highlight-card").count() == 0
    page.locator(".highlight-filter select").select_option("blue")
    page.locator(".highlight-card a").click()
    page.locator("mark.saved-highlight.highlight-flash").first.wait_for()
    page.evaluate("location.hash='ajustes'")
    page.locator("#exp").wait_for()
    backup = page.locator("#exp").input_value()
    page.evaluate("S.highlights=[];save()")
    page.locator("#imp").fill(backup)
    page.locator('[data-a=imp]').click()
    page.wait_for_function("page==='inicio'")
    assert page.evaluate("S.highlights.length") == 1
    page.evaluate("location.hash='apuntes'")
    page.locator(".highlight-delete").click()
    assert page.evaluate("S.highlights.length") == 0
    page.reload()
    assert page.locator(".highlight-card").count() == 0
    assert not errors, errors
    print("Resaltados OK: selección múltiple, color, recarga, búsqueda, enlace, exportación e importación")
    page.close()

if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome", headless=True)
        try:
            run(browser)
        finally:
            browser.close()
