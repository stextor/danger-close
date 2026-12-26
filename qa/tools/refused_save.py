#!/usr/bin/env python3
"""refused_save.py — saves a browser refuses, and a change made with a button, in Chromium, for t127 §P (v6.64: D-96, D-97, D-98). Prints one line of JSON;
reads nothing but the page it is given. The storage is really filled, not stubbed, so the refusal is the browser's own.
usage: python3 refused_save.py <index.html> ['[{"key","label","bg"}, ...]' — the skins to try the notice on]"""
import json, os, sys, time
o = {}
PLAN = "() => JSON.stringify(Object.keys(localStorage).filter(k => k.startsWith('dc:danger_close:') && !/draft|skin/.test(k)).sort().map(k => [k, localStorage[k]]))"
FILL = "() => { let n = 1 << 22, s = ''; while (n >= 256) { try { localStorage.setItem('other', s + 'z'.repeat(n)); s += 'z'.repeat(n); } catch (e) { n >>= 1; } } return s.length; }"
NAME = "() => { const n = Object.keys(localStorage).find(k => /portfolio/.test(k)); return n ? JSON.parse(localStorage[n]).nameA : null; }"
STUB = "() => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; }"
def main():
    from playwright.sync_api import sync_playwright
    page = os.path.abspath(sys.argv[1]); skins = json.loads(sys.argv[2]) if len(sys.argv) > 2 else []; t0 = time.time(); o["secs"] = {}; lap = lambda k: o["secs"].__setitem__(k, round(time.time() - t0, 1))
    with sync_playwright() as p:
        b = p.chromium.launch()
        def start(init=None, **kw):
            cx = b.new_context(**({"viewport": {"width": 1280, "height": 1000}} | kw)); cx.route("**/fonts.g*/**", lambda r: r.abort())
            if init: cx.add_init_script(init)
            pg = cx.new_page(); pg.goto("file://" + page); gate(pg); return cx, pg
        def gate(pg):
            pg.wait_for_timeout(1000)
            if pg.locator("#dc-dg-check").count() and pg.locator("#dc-dg-check").is_visible(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(300)
        def example(pg): pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200)
        def tab(pg, t): pg.locator("button.tab", has_text=t).first.click(); pg.wait_for_timeout(500)
        save = lambda pg: (pg.locator("button", has_text="SAVE & APPLY").first.click(), pg.wait_for_timeout(500))
        kind = lambda pg: pg.evaluate("() => { const e = document.querySelector('[data-dc-not-saved]'); return e && e.getAttribute('data-dc-not-saved'); }")
        toast = lambda pg: pg.get_by_text("✓ SAVED & APPLIED", exact=False).count() > 0
        def put(pg, i, t): e = pg.locator("input,select,textarea").nth(i); e.scroll_into_view_if_needed(); e.click(); pg.keyboard.press("Control+A"); pg.keyboard.insert_text(t)
        find = lambda pg, v: pg.evaluate("v => [...document.querySelectorAll('input,select,textarea')].findIndex(e => e.offsetParent && e.value === v)", v)

        # 1 · the browser's own storage, really full. The plan's text hardly grows and is taken; the expense table grows by 4,000 letters and is not
        cx, pg = start(); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]"); example(pg); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]")
        tab(pg, "my data"); save(pg); f = o["full"] = {}; was = pg.evaluate(PLAN); label = json.loads(dict(json.loads(was))[next(k for k, _ in json.loads(was) if "expenses" in k)])[0]["label"]
        def change(): put(pg, find(pg, "Spouse A"), "Spouse Q"); put(pg, find(pg, label), "L" * 4000)
        pg.evaluate(FILL); change(); save(pg); f["notice"] = kind(pg); f["refused"] = f["notice"] is not None and not toast(pg); f["same"] = pg.evaluate(PLAN) == was
        f["free"] = pg.evaluate("() => { let n = 0; try { while (n < 4000) { localStorage.setItem('probe', 'y'.repeat(n + 100)); n += 100; } } catch (e) {} localStorage.removeItem('probe'); return n; }")
        pg.reload(); gate(pg); pg.wait_for_timeout(800); tab(pg, "my data"); f["next"] = pg.evaluate("() => [...document.querySelectorAll('input')].find(e => e.type === 'text' && e.offsetParent).value")
        f["later"], f["laterName"] = "no", False
        if f["next"] == "Spouse A":   # the earlier plan is there to be changed again
            change(); save(pg); again = kind(pg); pg.evaluate("() => localStorage.removeItem('other')"); tab(pg, "my data"); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(500)
            f["later"] = "saved" if again and kind(pg) is None and toast(pg) else "no"; f["laterName"] = pg.evaluate(NAME) == "Spouse Q"
        cx.close()

        lap('before 2')
        # 2 · storage blocked by the browser: every touch of localStorage throws
        cx, pg = start("Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError'); } });"); example(pg); q = o["blocked"] = {"tabs": pg.locator("button.tab").count()}; tab(pg, "my data"); save(pg); q["notice"] = kind(pg); cx.close()

        lap('before 3')
        # 3 · a row deleted with the mouse, and nothing typed
        cx, pg = start(); example(pg); tab(pg, "my data"); rows = lambda: pg.locator("button[title=Delete]").count(); n = rows(); pg.locator("button[title=Delete]").first.click(); pg.wait_for_timeout(200)
        w = o["row"] = {"marked": pg.get_by_text("● Unsaved changes", exact=False).count() == 1 and rows() == n - 1}; tab(pg, "taxes"); w["asked"] = pg.get_by_text("You have unsaved edits in My Data", exact=False).count() == 1; w["asked"] and pg.get_by_text("DISCARD & LEAVE", exact=False).first.click(); pg.wait_for_timeout(300); tab(pg, "my data"); w["back"] = rows() == n; cx.close()

        lap('before 4')
        # 4 · the notice on a phone, by touch
        o["phone"] = []
        for wd in (390, 320):
            cx, pg = start(viewport={"width": wd, "height": 800}, has_touch=True, is_mobile=True); example(pg)
            m = pg.evaluate("() => [...document.querySelectorAll('select')].findIndex(e => e.offsetParent && [...e.options].some(x => /my data/i.test(x.text)))"); s = pg.locator("select").nth(m); s.select_option(label=[t for t in s.locator("option").all_inner_texts() if "my data" in t.lower()][0]); pg.wait_for_timeout(500)
            pg.evaluate(STUB); s2 = pg.locator("button", has_text="SAVE & APPLY").last; s2.scroll_into_view_if_needed(); s2.tap(); pg.wait_for_timeout(500); r = pg.locator("[data-dc-not-saved]").bounding_box(); c = pg.locator("[data-dc-not-saved] button"); cb = c.bounding_box()
            x = {"width": wd, "inside": r["x"] >= 0 and r["x"] + r["width"] <= wd and r["y"] >= 0 and r["y"] + r["height"] <= 800, "button": cb["height"], "sideways": pg.evaluate("() => document.documentElement.scrollWidth > innerWidth + 1")}; c.tap(); pg.wait_for_timeout(200); x["inside"] = x["inside"] and kind(pg) is None; o["phone"].append(x); cx.close()

        lap('before 5')
        # 5 · its colours on every skin: the notice is put up once, and the skin changed under it from the Skins tab
        cx, pg = start(); example(pg); tab(pg, "my data"); pg.evaluate(STUB); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(500); tab(pg, "skins"); o["contrast"] = []
        for s in skins:
            pg.locator("button", has_text=s["label"]).first.evaluate("e => e.click()"); pg.wait_for_timeout(150)
            c = pg.evaluate("""() => { const e = document.querySelector('[data-dc-not-saved]'), cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); const rgb = c => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data].slice(0, 3); };
              const L = c => { const a = rgb(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }, bg = L(getComputedStyle(e).backgroundColor), all = [e, ...e.querySelectorAll('*')].filter(x => [...x.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()));
              return { bg: getComputedStyle(e).getPropertyValue('--bg').trim(), min: Math.min(...all.map(x => { const f = L(getComputedStyle(x).color); return (Math.max(f, bg) + .05) / (Math.min(f, bg) + .05); })) }; }""")
            o["contrast"].append({"skin": s["key"], "landed": c["bg"].lower() == s["bg"].lower(), "min": round(c["min"], 2)})
        cx.close()
        b.close()
try: main()
except Exception as e: o["error"] = f"{type(e).__name__}: {e}"[:400]
print(json.dumps(o, ensure_ascii=False))
