"""Prueba opcional de la interfaz con Python, Playwright y Chrome instalado."""
from pathlib import Path
from playwright.sync_api import sync_playwright


def run(browser):
    page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.route("https://fonts.**/*", lambda route: route.fulfill(status=200, content_type="text/css", body=""))
    page.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri())
    page.locator("#th").click()
    page.locator(".instrument .listen").click()
    assert page.evaluate("!!Snd.cur")
    page.locator(".instrument .listen").click()
    assert page.evaluate("!Snd.cur")
    page.evaluate("location.hash='leccion-24-2'")
    page.locator(".explain").wait_for()
    page.get_by_text("Próximo cambio").click()
    assert "Descarga" in page.locator(".explain").inner_text()
    page.evaluate("location.hash='montaje-proto'")
    page.locator("[data-g=hint]").click()
    assert page.locator(".targets circle").count() == 2
    page.locator(".pk[data-k=wire]").click()
    for hole in ("T+3", "C5"):
        page.locator(".board-tools input").fill(hole)
        page.locator(".board-tools form button").click()
        page.keyboard.press("Enter")
    assert "2 de 3" in page.locator(".guide header").inner_text()
    page.locator("[data-a=undo]").click()
    assert "1 de 3" in page.locator(".guide header").inner_text()
    page.locator("[data-a=redo]").click()
    assert "2 de 3" in page.locator(".guide header").inner_text()

    # Ejecutar la guía de la interfaz, además de evaluar el modelo por separado.
    failures = page.evaluate("""() => {
      const failures = [];
      for (const [id, lab] of Object.entries(LABS)) {
        const board = new Board({lab});
        $("#page").replaceChildren(board.node);
        for (let i=0; i<lab.steps.length && !board.done; i++) {
          const step = board.stepI;
          board.solve();
          for (let k=0; k<200 && board.stepI===step; k++) board.frame(.033);
          if (step===board.stepI) {failures.push([id,step]); break}
        }
        if (!board.done) failures.push(id+" incompleto");
        board.gn.querySelector("[data-g=reset]").click();
        if (board.done || board.stepI!==0) failures.push(id+" no se reinicia");
      }
      return failures;
    }""")
    assert not failures, failures
    for width in (390, 1366):
        page.set_viewport_size({"width":width, "height":844})
        overflow = page.evaluate("""async () => {
          const overflow = [];
          for (const t of TEMAS) {
            for (const [i, step] of stepsOf(t.id).entries()) {
              history.replaceState(null,"","#leccion-"+t.id+"-"+(i+1));
              go();
              await new Promise(resolve=>requestAnimationFrame(resolve));
              if (document.body.scrollWidth>innerWidth) overflow.push(location.hash);
              if (step.k==="synth") {
                const a=CASOS[t.id][2],input=$(".case input");
                if(input){input.value=String(a).replace(".",",");input.form.requestSubmit()}
                else $(".case [data-i='0']").click();
                if(!$(".case .good")) throw Error(location.hash);
              }
            }
          }
          return overflow;
        }""")
        assert not overflow, overflow
    assert not errors, errors
    print("Chrome OK · 32 montajes, 59 casos y todos los pasos en dos tamaños")


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        try:
            run(chrome)
        finally:
            chrome.close()
