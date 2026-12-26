#!/usr/bin/env python3
"""roth_typing.py — types into the Roth tab's boxes in Chromium, for t125 §P (v6.62, D-92). Prints one line of JSON; reads nothing but the page it is given.
A box's value set from a script never shows where the cursor lands, and a script-made event does not let the page redraw between its two halves, which a
real key press does (that is how D-95 hid). usage: python3 roth_typing.py <index.html>"""
import json, os, sys
o = {}
def main():
    from playwright.sync_api import sync_playwright
    page = os.path.abspath(sys.argv[1])
    with sync_playwright() as p:
        b = p.chromium.launch(); cx = b.new_context(viewport={"width": 1280, "height": 1000}); cx.route("**/fonts.g*/**", lambda r: r.abort()); pg = cx.new_page()
        def gate():
            pg.wait_for_timeout(1200)
            if pg.locator("#dc-dg-check").count() and pg.locator("#dc-dg-check").is_visible(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(400)
        def tab(t):
            if pg.get_by_text("SHOW ALL TABS", exact=False).count(): pg.get_by_text("SHOW ALL TABS", exact=False).first.click()
            pg.locator("button.tab", has_text=t).first.click(); pg.wait_for_timeout(700)
        box = lambda y: pg.locator(f'[data-dc-roth-year="{y}"]')
        val = lambda y: box(y).input_value()
        kb = pg.keyboard
        def put(y, v): box(y).click(); kb.type(v, delay=25)
        pg.goto("file://" + page); gate()
        pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1500)
        o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]")
        tab("my data"); i = pg.evaluate("[...document.querySelectorAll('input')].findIndex(e => e.value === 'Spouse A')"); n = pg.locator("input").nth(i)
        n.click(); kb.press("End"); kb.type("XYZ", delay=60); o["myData"] = n.input_value()
        n.fill("Spouse A"); pg.get_by_text("SAVE & APPLY", exact=False).first.click(); pg.wait_for_timeout(1500)   # the plan is now stored in this browser
        tab("roth")
        put(2030, "36000"); kb.press("Enter"); pg.wait_for_timeout(150); put(2030, "40000"); kb.press("Enter"); pg.wait_for_timeout(150); o["again"] = val(2030)
        put(2031, "500"); kb.press("Enter"); pg.wait_for_timeout(150); put(2031, "36000"); kb.press("Enter"); pg.wait_for_timeout(150); o["small"] = val(2031)
        box(2034).click(); kb.type("36000", delay=25); kb.press("Enter"); kb.type("41000", delay=0); kb.press("Enter"); pg.wait_for_timeout(150); o["enterAgain"] = val(2034)
        for v in ("11000", "22000", "33000"): box(2034).click(); kb.type(v, delay=0); kb.press("Enter")   # no pause: the page is still re-running the simulations
        pg.wait_for_timeout(400); o["burst"] = val(2034)
        put(2032, "1000"); kb.press("Tab"); pg.wait_for_timeout(150); put(2033, "0"); kb.press("Enter"); pg.wait_for_timeout(150); o["tabClick"] = val(2033)
        box(2036).click(); kb.press("End"); box(2036).click(); kb.type("44000", delay=25); kb.press("Enter"); pg.wait_for_timeout(150); o["afterEnd"] = val(2036)
        e = pg.locator("[data-dc-roth-every]"); e.click(); kb.type("500"); kb.press("Enter"); pg.wait_for_timeout(150); e.click(); kb.type("52000"); kb.press("Enter"); pg.wait_for_timeout(200)
        o["every"] = e.input_value(); o["everyAll"] = all(val(y) == "$52,000" for y in range(2029, 2041))
        box(2029).click()
        for y in range(2029, 2041): kb.type(str(1000 * (y - 2028)), delay=5); kb.press("Tab")
        pg.wait_for_timeout(500); o["runBoxes"] = [val(y) for y in range(2029, 2041)]; o["run"] = o["runBoxes"] == [f"${1000 * k:,}" for k in range(1, 13)]
        st = lambda: json.loads(pg.evaluate("localStorage.getItem('dc:danger_close:portfolio_v1')")).get("rothPlan", {}).get("byYear", {})
        o["runStored"] = [st().get(str(y)) for y in range(2029, 2041)] == [1000 * k for k in range(1, 13)]
        put(2035, "8000"); pg.get_by_text("ROTH CONVERSION STRATEGY", exact=False).first.click(); pg.wait_for_timeout(300); o["away"] = val(2035)
        pg.reload(); gate(); pg.wait_for_timeout(800); tab("roth"); o["reload"] = val(2035)
        cx.close(); cx = b.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True); cx.route("**/fonts.g*/**", lambda r: r.abort()); pg = cx.new_page(); kb = pg.keyboard
        pg.goto("file://" + page); gate(); pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1500); pg.locator('select[aria-label="Choose a tab"]').select_option("roth"); pg.wait_for_timeout(700)
        for y, a, c, k in ((2030, "36000", "40000", "tap"), (2031, "500", "36000", "tapSmall")):
            for v in (a, c): box(y).tap(); pg.wait_for_timeout(300); kb.type(v, delay=60); kb.press("Enter"); pg.wait_for_timeout(300)
            o[k] = val(y)
        box(2032).tap(); pg.wait_for_timeout(300); pg.evaluate("() => document.querySelector('[data-dc-roth-year=\"2032\"]').setSelectionRange(3, 3)")   # a phone leaves the cursor where the finger was
        box(2032).tap(); pg.wait_for_timeout(300); kb.type("45000", delay=60); kb.press("Enter"); pg.wait_for_timeout(300); o["tapCaret"] = val(2032)
        b.close()
try: main()
except Exception as ex: o["error"] = repr(ex)[:400]
print(json.dumps(o))
