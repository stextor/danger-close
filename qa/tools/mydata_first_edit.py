#!/usr/bin/env python3
"""mydata_first_edit.py — makes the FIRST edit in every My Data box in Chromium, for t126 §P (v6.63, D-95). Prints one line of JSON; reads nothing but the
page it is given. D-95 was a fault only real keys and clicks show: the page redrew between the two halves of one event and put the old value back, and an
event made by a script does not let it. So each box is edited from the keyboard, as the first change after the tab opens, and the tab is reopened (the
edit discarded) before the next box. usage: python3 mydata_first_edit.py <index.html> [every]   (every = only each Nth box, for a quick look)"""
import json, os, sys
o = {}
LIST = """() => [...document.querySelectorAll('input,select,textarea')].map((e, i) => ({ i, vis: !!e.offsetParent, dis: e.disabled || e.readOnly, tag: e.tagName, type: e.type, v: e.value, n: e.tagName === 'SELECT' ? e.options.length : 0, ph: e.placeholder || '' }))"""
AT = "i => { const e = document.querySelectorAll('input,select,textarea')[i]; e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); return e === document.activeElement; }"
VAL = "i => { const e = document.querySelectorAll('input,select,textarea')[i]; return e.type === 'checkbox' ? String(e.checked) : e.value; }"
def main():
    from playwright.sync_api import sync_playwright
    page, step = os.path.abspath(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 1
    with sync_playwright() as p:
        b = p.chromium.launch()
        def start(**kw):
            cx = b.new_context(**({"viewport": {"width": 1280, "height": 1000}} | kw)); cx.route("**/fonts.g*/**", lambda r: r.abort()); pg = cx.new_page()
            pg.goto("file://" + page); pg.wait_for_timeout(1000)
            if pg.locator("#dc-dg-check").count() and pg.locator("#dc-dg-check").is_visible(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(300)
            return cx, pg
        def example(pg): pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200)
        tab = lambda pg, t: pg.locator("button.tab", has_text=t).first.click()
        ready = lambda pg: pg.get_by_text("Pick the asset type from the dropdown", exact=False).first.wait_for()
        chip = lambda pg: pg.get_by_text("● Unsaved changes", exact=False).count()
        def reopen(pg):   # leave My Data, discarding, and come back: the next edit is a first edit again
            tab(pg, "skins"); d = pg.get_by_text("DISCARD & LEAVE", exact=False)
            if d.count(): d.first.click()
            pg.wait_for_function("!document.body.innerText.includes('Pick the asset type from the dropdown')"); tab(pg, "my data"); ready(pg)
        find = lambda pg, v, tag="input": pg.evaluate("([t, v]) => [...document.querySelectorAll('input,select,textarea')].findIndex(e => e.tagName.toLowerCase() === t && e.offsetParent && e.value === v)", [tag, v])

        # 1 · every box, one first edit each
        cx, pg = start(); example(pg); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]")
        tab(pg, "skins"); pg.wait_for_timeout(400); shell = sum(1 for c in pg.evaluate(LIST) if c["vis"]); tab(pg, "my data"); ready(pg)
        ctl = [c for c in pg.evaluate(LIST) if c["vis"]]; o["shell"] = shell; o["boxes"] = {}; o["lost"] = []; o["unmarked"] = []; o["skipped"] = []
        n = 0
        for k, c in enumerate(ctl):
            if k % step: continue
            n += 1
            if n % 50 == 0: cx.close(); cx, pg = start(); example(pg); tab(pg, "my data"); ready(pg)   # a new window: hundreds of reopenings in one outran the browser's own clean-up (6 GB, and it was killed)
            i, kb = c["i"], pg.keyboard; kind = "dropdown" if c["tag"] == "SELECT" else c["type"]; name = f"{kind} #{k} \"{c['v'][:24]}\""
            if c["dis"] or (kind == "dropdown" and c["n"] < 2): o["skipped"].append(name); continue
            if not pg.evaluate(AT, i): o["lost"].append(name + " (no focus)"); continue
            was = pg.evaluate(VAL, i)
            if kind == "dropdown":
                last = pg.evaluate("i => { const e = document.querySelectorAll('input,select,textarea')[i]; return e.selectedIndex === e.options.length - 1; }", i); kb.press("ArrowUp" if last else "ArrowDown"); ok = lambda now: now != was
            elif kind == "checkbox": kb.press("Space"); ok = lambda now: now != was
            elif kind == "date": kb.press("ArrowUp"); ok = lambda now: now != was and len(now) == 10
            else: kb.press("Control+A"); kb.press("8" if was == "7" else "7"); kb.press("5"); want = ("8" if was == "7" else "7") + "5"; ok = lambda now: now == want
            now = pg.evaluate(VAL, i); o["boxes"][kind] = o["boxes"].get(kind, 0) + 1
            if not ok(now): o["lost"].append(f"{name} -> \"{now[:24]}\"")
            if not chip(pg): o["unmarked"].append(name)
            reopen(pg)

        # 2 · a year typed over another and saved; the first edit after a save; a letter in the middle
        put = lambda i, t: (pg.evaluate(AT, i), pg.keyboard.press("Control+A"), pg.keyboard.type(t, delay=40))
        y = find(pg, "2029"); put(y, "2031"); o["year"] = pg.evaluate(VAL, y); pg.locator("button", has_text="SAVE & APPLY").first.click(); pg.wait_for_timeout(1500)
        o["yearStored"] = pg.evaluate("() => { for (const k of Object.keys(localStorage)) { try { const j = JSON.parse(localStorage[k]); if (j && j.retireYear) return j.retireYear; } catch (e) {} } return null; }")
        ready(pg); n = find(pg, "Spouse A"); pg.evaluate(AT, n); pg.keyboard.press("End"); pg.keyboard.type("XYZ", delay=40); o["afterSave"] = pg.evaluate(VAL, n)
        reopen(pg); n = find(pg, "Spouse A"); pg.evaluate(AT, n); pg.keyboard.press("Home"); pg.keyboard.type("XYZ", delay=40); o["front"] = pg.evaluate(VAL, n)
        try: pg.wait_for_function("() => Object.keys(localStorage).some(k => /draft/i.test(k))", timeout=15000)   # it is written two seconds after the last edit
        except Exception: pass
        o["draft"] = pg.evaluate("() => Object.keys(localStorage).filter(k => /draft/i.test(k)).map(k => (JSON.parse(localStorage[k]).portfolio || {}).nameA)[0] || null")
        tab(pg, "skins"); pg.wait_for_timeout(300); o["asks"] = pg.get_by_text("You have unsaved edits in My Data", exact=False).count() > 0
        cx.close()

        # 3 · a mouse click into a box, by hand speed; the guided setup opened from My Data; a phone, by touch
        cx, pg = start(); example(pg); tab(pg, "my data"); ready(pg); i = find(pg, "Spouse B"); pg.locator("input,select,textarea").nth(i).click(click_count=3); pg.keyboard.type("Pat", delay=70); o["mouse"] = pg.evaluate(VAL, i); reopen(pg)
        pg.get_by_text("GUIDED SETUP", exact=False).first.click(); pg.wait_for_timeout(500)
        w = pg.evaluate("() => [...document.querySelectorAll('input,select,textarea')].findIndex(e => e.offsetParent && e.type === 'text')"); pg.evaluate(AT, w); pg.keyboard.press("Control+A"); pg.keyboard.type("Pat", delay=40); o["setup"] = pg.evaluate(VAL, w); cx.close()
        cx, pg = start(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True); example(pg)
        m = pg.evaluate("() => [...document.querySelectorAll('select')].findIndex(e => e.offsetParent && [...e.options].some(x => /my data/i.test(x.text)))"); s = pg.locator("select").nth(m); s.select_option(label=[t for t in s.locator("option").all_inner_texts() if "my data" in t.lower()][0]); ready(pg)
        i = find(pg, "Spouse A"); e = pg.locator("input,select,textarea").nth(i); e.tap(); pg.keyboard.press("End"); pg.keyboard.type("XYZ", delay=60); o["touch"] = pg.evaluate(VAL, i); cx.close(); b.close()
try: main()
except Exception as e: o["error"] = f"{type(e).__name__}: {e}"[:400]
print(json.dumps(o, ensure_ascii=False))
