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

    # Arranque del tema con sus previos, y la pregunta con el circuito en la misma pantalla
    page.evaluate("location.hash='leccion-2-1'")
    assert page.locator(".puente .lk a").first.get_attribute("href") == "#leccion-1"
    page.evaluate("location.hash='leccion-1-7'")
    page.get_by_text("encendida", exact=True).wait_for()
    page.locator(".prueba [data-h][aria-label^=Interruptor]").dispatch_event("click")
    page.get_by_text("apagada", exact=True).wait_for()
    page.locator(".prueba summary").click()
    assert "volver" in page.locator(".prueba details").inner_text()
    page.evaluate("location.hash='leccion-2-8'")
    page.locator(".prueba [data-h][aria-label^=Interruptor]").dispatch_event("click")
    page.wait_for_timeout(400)
    outs = page.locator(".prueba .outs").inner_text().replace("\u00a0", " ")
    assert "En la lamparita\n0 V" in outs, outs

    # Menú: panel encima en pantallas angostas, columna que se oculta y se recuerda en las anchas
    page.locator("#menu").click()
    page.locator("#side.open").wait_for()
    assert page.evaluate("document.activeElement.id") == "sidex"
    page.locator("#sidex").click()
    assert not page.locator("#side").is_visible()
    page.set_viewport_size({"width": 1024, "height": 768})
    ancho = page.locator("#page").bounding_box()["width"]
    page.locator("#menu").click()
    assert not page.locator("#side").is_visible() and page.locator("#page").bounding_box()["width"] > ancho + 250
    assert page.locator("#menu").get_attribute("aria-expanded") == "false"
    page.reload()
    assert not page.locator("#side").is_visible()
    page.keyboard.press("/")
    assert page.locator("#side").is_visible() and page.evaluate("document.activeElement.id") == "search"
    page.locator("#search").blur()
    page.locator("#fs").click()
    page.wait_for_function("document.fullscreenElement && document.documentElement.classList.contains('fs')")
    page.evaluate("location.hash='leccion-3-1'")
    page.wait_for_function("lesson===3")
    assert page.evaluate("!!document.fullscreenElement")
    page.evaluate("setStep(0)")
    page.locator("#sig").click()
    page.locator("#sig").click()
    assert page.evaluate("stepN") == 2
    page.locator("#ant").click()
    assert page.evaluate("stepN") == 1
    page.keyboard.press("f")
    page.wait_for_function("!document.fullscreenElement && !document.documentElement.classList.contains('fs')")
    page.set_viewport_size({"width": 390, "height": 844})

    # Gesto de un dedo: horizontal cambia de paso; vertical, pellizco, bordes, controles y placa no
    tactil = browser.new_context(viewport={"width": 1024, "height": 768}, has_touch=True, is_mobile=True)
    tab = tactil.new_page()
    tab.route("https://fonts.**/*", lambda route: route.fulfill(status=200, content_type="text/css", body=""))
    tab.goto((Path(__file__).resolve().parents[1] / "index.html").as_uri() + "#leccion-3-2")
    tab.wait_for_function("lesson===3 && stepN===1")
    cdp = tactil.new_cdp_session(tab)

    def gesto(*dedos):
        def puntos(k):
            return [{"x": x + dx * k, "y": y + dy * k, "id": i} for i, (x, y, dx, dy) in enumerate(dedos)]
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": puntos(0)})
        for k in range(1, 41):  # pasos chicos: así compite el desplazamiento del navegador
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": puntos(k / 40)})
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        tab.wait_for_timeout(120)
        return tab.evaluate("[stepN, $('#page').style.transform]")

    def sobre(sel, dx):
        tab.locator(sel).first.scroll_into_view_if_needed()
        c = tab.locator(sel).first.bounding_box()
        return gesto((c["x"] + c["width"] / 2, c["y"] + c["height"] / 2, dx, 4))

    assert gesto((600, 280, -150, 25)) == [2, ""]
    assert gesto((600, 280, 150, 25)) == [1, ""]
    assert gesto((600, 280, -35, 0))[0] == 1
    assert gesto((600, 280, -60, -150))[0] == 1
    assert gesto((8, 280, 200, 0))[0] == 1
    assert sobre("#page input[type=range]", -120)[0] == 1
    tab.evaluate("location.hash='leccion-12-7'")
    tab.wait_for_function("lesson===12 && stepN===6")
    assert sobre(".bsvg", -150)[0] == 6
    assert gesto((500, 250, -100, 0), (600, 280, 100, 0))[0] == 6
    assert tab.evaluate("visualViewport.scale") > 1.1
    tactil.close()

    # Placa: pista, colocar por coordenada, deshacer y rehacer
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

    # Entrar y salir con el cursor no debe dejar errores ni el nodo marcado
    page.locator(".bsvg").hover(position={"x": 120, "y": 120})
    assert page.evaluate("!!$('.netg').innerHTML")
    page.locator("h1").hover()
    assert page.evaluate("!$('.netg').innerHTML")

    # Multímetro en frecuencia y osciloscopio con sus mandos
    freq = page.evaluate("""() => new Promise(resolve => {
      const board = new Board({lab: LABS.visor});
      $("#page").replaceChildren(board.node);
      board.openMeter({mode:"Hz", red:"H6", black:"B-20"});
      Object.assign(board.scope, {a:"J6", b:"J5", vdiv:1, ac:true, trig:0});
      let n = 0;
      const next = () => ++n < 60 ? requestAnimationFrame(next) : resolve([board.meter.value, board.scope.locked]);
      next();
    })""")
    assert 900 < freq[0] < 990 and freq[1], freq

    # Las averías no muestran la causa hasta pedir la pista
    page.evaluate("location.hash='montaje-falla_chip'")
    page.locator(".diag p").first.wait_for()
    assert "pata 14" not in page.locator(".diag").inner_text()
    page.locator("[data-g=hint]").click()
    assert "pata 14" in page.locator(".diag").inner_text()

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

    # Todas las actividades se crean y responden a sus controles sin errores
    page.evaluate("""() => {
      for (const id of Object.keys(WID)) {
        const node = WID[id]();
        $("#page").replaceChildren(node);
        for (const input of node.querySelectorAll("input[type=range]"))
          for (const v of [input.min, input.max]) { input.value = v; input.dispatchEvent(new Event("input", {bubbles:true})); }
        for (const b of node.querySelectorAll(".seg button")) b.click();
        node.redraw?.();
        Snd.stop();
      }
    }""")
    page.evaluate("location.hash='calculadoras'")
    first = page.locator(".calc").first
    first.locator("input").nth(2).fill("10")
    assert "150 Ω" in first.inner_text()
    first.locator("input").nth(2).fill("nada")
    assert "Escribí un valor" in first.inner_text()

    for width in (390, 1366):
        page.set_viewport_size({"width":width, "height":844})
        overflow = page.evaluate("""async () => {
          const overflow = [];
          for (const h of [...Object.keys(ROUTES), "montaje-libre", "montaje-voz"]) {
            history.replaceState(null,"","#"+h);
            go();
            await new Promise(resolve=>requestAnimationFrame(resolve));
            if (document.body.scrollWidth>innerWidth) overflow.push(location.hash);
          }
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
    print("Chrome OK · 39 montajes, 59 casos, actividades y todos los pasos en dos tamaños")


if __name__ == "__main__":
    with sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome", headless=True, args=["--mute-audio"])
        try:
            run(chrome)
        finally:
            chrome.close()
