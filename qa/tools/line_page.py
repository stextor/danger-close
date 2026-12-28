#!/usr/bin/env python3
"""line_page.py — the Roth tab's income line in Chromium, for t130 §P (v6.67). It saves the example, picks a line from the keyboard, presses the button with the mouse,
undoes it, fills again and reloads; types My Data's cushion a key at a time (a script-made edit cannot see one the page throws away, D-95); measures the year table on
a desktop; then looks at the tab at three phone widths, by touch, with the table scrolled to its last column, and at the YEAR column in every skin. Prints one line of
JSON; reads nothing but the page it is given.
usage: python3 line_page.py <index.html> '[{"key","label","bg"}, ...]' — the skins to look at the table in"""
import json, os, sys
sys.dont_write_bytecode = True   # leave no cache file beside the tools
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aca_page import OVERLAP
o = {"footer": "", "line": None, "filled": {}, "stored": None, "undone": {}, "reloaded": {}, "lineBack": None, "cushionFirst": False, "cushion": None, "says": "", "desk": {}, "phone": [], "skins": []}
STORED = "() => { const k = Object.keys(localStorage).find(k => /portfolio/.test(k)); return k ? JSON.parse(localStorage[k]) : null; }"
BOXES = "() => Object.fromEntries([...document.querySelectorAll('[data-dc-roth-year]')].map(b => [b.getAttribute('data-dc-roth-year'), +b.value.replace(/[$,]/g, '')]))"
# is the YEAR cell's ground opaque? its lowest layer is a color with no transparency
SOLID = """() => { const c = document.querySelector('[data-dc-roth-table]').children[12], s = getComputedStyle(c), a = (s.backgroundColor.match(/rgba?\\(([^)]+)\\)/) || ['', '0,0,0,0'])[1].split(',').map(Number); return s.position === 'sticky' && (a.length < 4 || a[3] === 1); }"""
def main():
    from playwright.sync_api import sync_playwright
    page = os.path.abspath(sys.argv[1])
    with sync_playwright() as p:
        b = p.chromium.launch()
        def gate(pg):
            pg.wait_for_timeout(1000)
            if pg.locator("#dc-dg-check").count() and pg.locator("#dc-dg-check").is_visible(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(300)
        def tab(pg, t): pg.locator("button.tab", has_text=t).first.click(); pg.wait_for_timeout(900)
        def pick(pg): return pg.locator("[data-dc-roth-line-pick]")
        # 1 · on a desktop
        cx = b.new_context(viewport={"width": 1280, "height": 1000}); cx.route("**/fonts.g*/**", lambda r: r.abort()); pg = cx.new_page(); pg.goto("file://" + page); gate(pg)
        pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]")
        tab(pg, "my data"); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(1500); tab(pg, "roth")
        s = pick(pg); s.scroll_into_view_if_needed(); s.focus()
        for _ in range(3): pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(250)
        o["line"] = s.input_value(); f = pg.locator("[data-dc-roth-fill]"); f.click(); pg.wait_for_timeout(1200); o["filled"] = pg.evaluate(BOXES); o["stored"] = pg.evaluate(STORED)["rothPlan"]
        pg.locator("[data-dc-roth-undo]").click(); pg.wait_for_timeout(900); o["undone"] = pg.evaluate(BOXES); f.click(); pg.wait_for_timeout(1200)
        pg.reload(); gate(pg); pg.wait_for_timeout(800); tab(pg, "roth"); o["reloaded"] = pg.evaluate(BOXES); o["lineBack"] = pick(pg).input_value()
        o["desk"] = pg.evaluate("() => { const t = document.querySelector('[data-dc-roth-table]'); return { table: t.scrollWidth, box: t.parentElement.clientWidth }; }")
        tab(pg, "my data"); c = pg.locator("[data-dc-aca-cushion]"); c.scroll_into_view_if_needed(); c.click(); pg.keyboard.press("Control+A"); pg.keyboard.type("6000", delay=20); o["cushionFirst"] = c.input_value() == "6000"
        pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(1500); o["cushion"] = pg.evaluate(STORED)["acaBridge"]["cushion"]; tab(pg, "roth"); o["says"] = " ".join(pg.locator("[data-dc-roth-line-says]").inner_text().split())
        keep = pg.evaluate("() => JSON.stringify(Object.entries(localStorage))"); cx.close()
        # 2 · on phones, by touch
        for wd in (390, 360, 320):
            cx = b.new_context(viewport={"width": wd, "height": 800}, has_touch=True, is_mobile=True); cx.route("**/fonts.g*/**", lambda r: r.abort()); cx.add_init_script("if (!localStorage.length) for (const [k, v] of " + keep + ") localStorage[k] = v;"); pg = cx.new_page(); pg.goto("file://" + page); gate(pg); pg.wait_for_timeout(800)
            m = pg.evaluate("() => [...document.querySelectorAll('select')].findIndex(e => e.offsetParent && [...e.options].some(x => /my data/i.test(x.text)))"); q = pg.locator("select").nth(m); q.select_option(label=[z for z in q.locator("option").all_inner_texts() if "roth" in z.lower()][0]); pg.wait_for_timeout(1000)
            x = {"width": wd}; s = pick(pg); s.scroll_into_view_if_needed(); x["pick"] = round(s.bounding_box()["height"]); s.select_option("22"); pg.wait_for_timeout(500); f = pg.locator("[data-dc-roth-fill]"); x["press"] = round(f.bounding_box()["height"]); before = pg.evaluate(BOXES); f.tap(); pg.wait_for_timeout(1200); x["pressed"] = pg.evaluate(BOXES) != before
            x["sideways"] = pg.evaluate("() => document.documentElement.scrollWidth") > wd + 1
            scope = lambda sel: "(() => { const e = document.querySelector('" + sel + "'); return [e, ...e.querySelectorAll('*')]; })()"
            x["overlaps"] = [h for sel in ("[data-dc-roth-amounts]", "[data-dc-roth-table]", "[data-dc-room-note]") for h in pg.evaluate(OVERLAP.replace("document.querySelectorAll('body *')", scope(sel)))[:4]]
            box = pg.locator("[data-dc-roth-table]").locator("xpath=.."); box.scroll_into_view_if_needed(); box.evaluate("e => { e.scrollLeft = 9999; }"); pg.wait_for_timeout(200); x["scrolled"] = round(box.evaluate("e => e.scrollLeft"))
            x["yearAt"] = round(pg.evaluate("() => { const t = document.querySelector('[data-dc-roth-table]'); return t.children[12].getBoundingClientRect().left - t.parentElement.getBoundingClientRect().left; }"), 1); x["solid"] = pg.evaluate(SOLID); o["phone"].append(x); cx.close()
        # 3 · the YEAR column's ground in every skin
        cx = b.new_context(viewport={"width": 1280, "height": 1000}); cx.route("**/fonts.g*/**", lambda r: r.abort()); cx.add_init_script("if (!localStorage.length) for (const [k, v] of " + keep + ") localStorage[k] = v;"); pg = cx.new_page(); pg.goto("file://" + page); gate(pg); pg.wait_for_timeout(800)
        for s in json.loads(sys.argv[2]) if len(sys.argv) > 2 else []:
            tab(pg, "skins"); pg.locator("button", has_text=s["label"]).first.evaluate("e => e.click()"); pg.wait_for_timeout(150); tab(pg, "roth")
            o["skins"].append({"skin": s["key"], "landed": pg.evaluate("() => getComputedStyle(document.querySelector('[data-dc-roth-table]')).getPropertyValue('--bg').trim()").lower() == s["bg"].lower(), "solid": pg.evaluate(SOLID)})
        cx.close()
        b.close()
if __name__ == "__main__":
    try: main()
    except Exception as e: o["error"] = f"{type(e).__name__}: {e}"[:400]
    print(json.dumps(o, ensure_ascii=False))
