#!/usr/bin/env python3
"""aca_page.py — the marketplace income limit in Chromium, for t128 §P (v6.65: D-94). It types the premium, ticks the switch and changes the cushion as a person does,
with a mouse and a keyboard, saves, reloads and reads the Roth tab; then looks at both pages at three phone widths, by touch. A script-made edit cannot see an edit
the page throws away (D-95), so a new way of entering data is tried here. Prints one line of JSON; reads nothing but the page it is given.
usage: python3 aca_page.py <index.html>"""
import json, os, sys
o = {"saved": None, "back": False, "first": False, "firstTick": False, "held": 0, "table": "", "phone": []}
STORED = "() => { const k = Object.keys(localStorage).find(k => /portfolio/.test(k)); return k ? JSON.parse(localStorage[k]).acaBridge : null; }"
# pairs of visible text boxes from different elements that overlap by more than 3 px each way (t45's detector)
OVERLAP = """() => { const clip = (e, r) => { let L = r.left, T = r.top, R = r.right, B = r.bottom;
            for (let a = e; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.display === 'none' || cs.visibility === 'hidden') return null;
              if (a !== e || cs.overflowX !== 'visible' || cs.overflowY !== 'visible') { const q = a.getBoundingClientRect();
                if (cs.overflowX !== 'visible') { L = Math.max(L, q.left); R = Math.min(R, q.right); } if (cs.overflowY !== 'visible') { T = Math.max(T, q.top); B = Math.min(B, q.bottom); } } }
            return (R - L > 0 && B - T > 0) ? { left: L, top: T, right: R, bottom: B } : null; };
          const leaves = [...document.querySelectorAll('body *')].filter(e => !e.closest('svg') && !(e.closest('details:not([open])') && !e.closest('summary'))
            && !['OPTION', 'SELECT', 'SCRIPT', 'STYLE'].includes(e.tagName) && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
          const R = []; for (const e of leaves) { const rg = document.createRange(); for (const n of e.childNodes) if (n.nodeType === 3 && n.textContent.trim()) {
            rg.selectNodeContents(n); for (const r0 of rg.getClientRects()) { const r = clip(e, r0); if (r) R.push({ t: n.textContent.trim().slice(0, 24), r, e }); } } }
          const hits = []; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) { if (R[i].e === R[j].e) continue; const a = R[i].r, b = R[j].r;
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 3 && oy > 3) hits.push(R[i].t + ' / ' + R[j].t); } return hits; }"""
def main():
    from playwright.sync_api import sync_playwright
    page = os.path.abspath(sys.argv[1])
    with sync_playwright() as p:
        b = p.chromium.launch()
        def gate(pg):
            pg.wait_for_timeout(1000)
            if pg.locator("#dc-dg-check").count() and pg.locator("#dc-dg-check").is_visible(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(300)
        def start(**kw):
            cx = b.new_context(**({"viewport": {"width": 1280, "height": 1000}} | kw)); cx.route("**/fonts.g*/**", lambda r: r.abort()); pg = cx.new_page(); pg.goto("file://" + page); gate(pg); return cx, pg
        def example(pg): pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200)
        def tab(pg, t): pg.locator("button.tab", has_text=t).first.click(); pg.wait_for_timeout(600)
        prem = lambda pg: pg.locator("label", has_text="Benchmark silver premium").first.locator("xpath=following-sibling::input").first
        def key(pg, e, v): e.scroll_into_view_if_needed(); e.click(); pg.keyboard.press("Control+A"); pg.keyboard.type(v, delay=15)
        def none(pg):   # no conversions, so the limit has something it can hold
            tab(pg, "roth"); e = pg.locator("[data-dc-roth-every]").first; key(pg, e, "0"); pg.keyboard.press("Enter"); pg.wait_for_timeout(500)
        # 1 · on a desktop, by keyboard and mouse
        cx, pg = start(); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]"); example(pg); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]") or o["footer"]
        none(pg); tab(pg, "my data"); key(pg, prem(pg), "3200"); o["first"] = prem(pg).input_value() == "3200"
        home = pg.evaluate("() => { const l = [...document.querySelectorAll('label')].find(l => /home move|move at retirement/i.test(l.textContent)); return !!l; }")
        h = pg.locator("[data-dc-aca-hold]"); h.scroll_into_view_if_needed(); h.click(); pg.wait_for_timeout(150); c = pg.locator("[data-dc-aca-cushion]"); key(pg, c, "6000"); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(1500)
        o["saved"] = pg.evaluate(STORED); pg.reload(); gate(pg); pg.wait_for_timeout(800); tab(pg, "my data"); h = pg.locator("[data-dc-aca-hold]"); o["back"] = h.is_checked() and pg.locator("[data-dc-aca-cushion]").input_value() == "6000" and prem(pg).input_value() == "3200"
        h.scroll_into_view_if_needed(); h.click(); pg.wait_for_timeout(150); o["firstTick"] = not h.is_checked() and pg.get_by_text("● Unsaved changes", exact=False).count() == 1; h.click(); pg.wait_for_timeout(100)
        # a year it can hold: the example's home-move cash gone, so its after-tax money does not pay for the first years
        pg.evaluate("() => { const k = Object.keys(localStorage).find(k => /portfolio/.test(k)), p = JSON.parse(localStorage[k]); p.homeMoveCash = 0; localStorage[k] = JSON.stringify(p); }"); keep = pg.evaluate("() => JSON.stringify(Object.entries(localStorage))"); cx.close()
        def seeded(**kw):
            cx = b.new_context(**({"viewport": {"width": 1280, "height": 1000}} | kw)); cx.route("**/fonts.g*/**", lambda r: r.abort()); cx.add_init_script("if (!localStorage.length) for (const [k, v] of " + keep + ") localStorage[k] = v;"); pg = cx.new_page(); pg.goto("file://" + page); gate(pg); pg.wait_for_timeout(800); return cx, pg
        cx, pg = seeded(); tab(pg, "roth"); pg.wait_for_timeout(600); o["table"] = " ".join(pg.locator("[data-dc-aca-years]").inner_text().split()); o["held"] = o["table"].lower().count("held under"); cx.close()
        # 2 · on phones, by touch
        for wd in (390, 360, 320):
            cx, pg = seeded(viewport={"width": wd, "height": 800}, has_touch=True, is_mobile=True); x = {"width": wd, "sideways": False, "overlaps": [], "tick": 0}
            def go(t):
                m = pg.evaluate("() => [...document.querySelectorAll('select')].findIndex(e => e.offsetParent && [...e.options].some(x => /my data/i.test(x.text)))"); s = pg.locator("select").nth(m); s.select_option(label=[q for q in s.locator("option").all_inner_texts() if t in q.lower()][0]); pg.wait_for_timeout(900)
            for t, sel in (("roth", "[data-dc-aca-years]"), ("my data", "[data-dc-aca-hold]")):
                go(t); e = pg.locator(sel).first; e.scroll_into_view_if_needed(); pg.wait_for_timeout(300)
                x["sideways"] = x["sideways"] or pg.evaluate("() => document.documentElement.scrollWidth") > wd + 1   # against the phone's own width: innerWidth grows with a page that is too wide
                scope = "(() => { const e = document.querySelector('" + sel + "'), c = e.closest('div[style*=\"max-width\"]') || e; return [c, ...c.querySelectorAll('*')]; })()"
                x["overlaps"] += pg.evaluate(OVERLAP.replace("document.querySelectorAll('body *')", scope))[:4]
            lab = pg.locator("[data-dc-aca-hold]").first.locator("xpath=.."); x["tick"] = round(lab.bounding_box()["height"]); lab.tap(); pg.wait_for_timeout(200)
            if pg.locator("[data-dc-aca-hold]").is_checked(): x["tick"] = 0   # the tap did nothing
            o["phone"].append(x); cx.close()
        b.close()
if __name__ == "__main__":   # line_page.py borrows the overlap detector
    try: main()
    except Exception as e: o["error"] = f"{type(e).__name__}: {e}"[:400]
    print(json.dumps(o, ensure_ascii=False))
