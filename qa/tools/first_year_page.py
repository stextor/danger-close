#!/usr/bin/env python3
"""first_year_page.py — for t134 §P (v6.71), on the built page in Chromium: the Verify tab's width at every pixel from 320 to 460 (F-40); then a plan dated in July of
its first projected year, at four widths: sideways scroll and page errors on every tab, the lines that say what the first year counts, and the months printed under the
first row's year on the Withdrawal and Social Security tabs. Prints one JSON line.
usage: python3 first_year_page.py <built index.html>"""
import json, re, sys
from playwright.sync_api import sync_playwright
PLAN = {"asOf": "2027-07-04", "dobA": "1958-06-01", "dobB": "1960-03-01", "retireYear": 2024, "retireYearB": 2024, "homeMoveCash": 0}
CELL = """e => { const c = e.closest('div[style*="padding"]').getBoundingClientRect(), r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect();
  return { says: e.textContent, inside: t.left >= c.left - .5 && t.right <= c.right + .5 && t.top >= c.top && t.bottom <= c.bottom + .5, lines: new Set([...r.getClientRects()].map(x => Math.round(x.top))).size, box: [t.left, t.right, c.left, c.right].map(Math.round) }; }"""
def main():
    o = {"at": {}}
    with sync_playwright() as p:
        b = p.chromium.launch()
        def start(w, store=None):
            cx = b.new_context(viewport={"width": w, "height": 900}); cx.route("**/fonts.g*/**", lambda r: r.abort())
            if store: cx.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;for(const [k,v] of " + json.dumps(store) + ")localStorage[k]=v;}")
            pg = cx.new_page(); pg.bad = []; pg.on("pageerror", lambda e: pg.bad.append(str(e)[:200])); pg.goto("file://" + sys.argv[1]); pg.wait_for_timeout(1200)
            if pg.locator("#dc-dg-check").count(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(300)
            return cx, pg
        def names(pg, w):
            get = lambda: pg.evaluate("[...document.querySelectorAll('select[aria-label=\"Choose a tab\"] option')].map(x => x.textContent)") if w < 600 else [x.strip() for x in pg.locator("button.tab").all_inner_texts()]
            t = get()
            if len(t) < 20: pg.locator("button", has_text=re.compile("SHOW ALL TABS|ALL", re.I)).first.click(); pg.wait_for_timeout(300); t = get()
            return t
        def pick(pg, w, t):
            if w < 600: pg.get_by_label("Choose a tab").select_option(label=t)
            else: pg.locator("button.tab", has_text=re.compile(r"^\s*" + re.escape(t) + r"\s*$", re.I)).first.click()
            pg.wait_for_timeout(350)
        cx, pg = start(1280); pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200)
        o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]"); names(pg, 1280)
        pick(pg, 1280, "my data"); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(1000)
        plain = [list(x) for x in pg.evaluate("Object.entries(localStorage)")]; cx.close()
        store = [[k, json.dumps({**json.loads(v), **PLAN}) if "portfolio" in k else v] for k, v in plain]
        cx, pg = start(360, plain); names(pg, 360); pick(pg, 360, "VERIFY"); pg.wait_for_timeout(600); wide = []; tried = 0
        for w in range(320, 461):
            pg.set_viewport_size({"width": w, "height": 900}); pg.wait_for_timeout(40); tried += 1; s = pg.evaluate("document.documentElement.scrollWidth")
            if s > w: wide.append([w, s])
        o["verify"] = {"tried": tried, "wide": wide}; cx.close()
        for w in (1280, 390, 360, 320):
            cx, pg = start(w, store); r = {"tabs": 0, "sideways": [], "notes": 0, "outside": 0, "cells": {}}
            for t in names(pg, w):
                pick(pg, w, t); r["tabs"] += 1
                if pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"): r["sideways"].append(t)
                q = pg.locator("[data-dc-start-note]")
                if q.count(): r["notes"] += 1; x = q.first.bounding_box(); r["outside"] += 0 if q.count() == 1 and x and x["x"] >= 0 and x["x"] + x["width"] <= w + 1 and x["height"] > 10 else 1
                c = pg.locator("[data-dc-part-year]")
                if c.count(): r["cells"][t.upper()] = c.first.evaluate(CELL)
            r["errors"] = pg.bad; o["at"][str(w)] = r; cx.close()
        b.close()
    return o
if __name__ == "__main__":
    try: print(json.dumps(main()))
    except Exception as e: print(json.dumps({"error": str(e)[:600]}))
