#!/usr/bin/env python3
"""retired_page.py — a plan that retired three years before its own date, on the built page in Chromium, for t133 §P (v6.70). It opens every tab at four widths and
reports sideways scroll, page errors, which tabs show the line that says where the projection starts, whether that line stays inside the page, and how many
retirement-year buttons there are; then where the mortgage slider sits when the example opens. Prints one JSON line.
usage: python3 retired_page.py <built index.html>"""
import json, re, sys
from playwright.sync_api import sync_playwright
PLAN = {"asOf": "2027-07-04", "dobA": "1958-06-01", "dobB": "1960-03-01", "retireYear": 2024, "retireYearB": 2024, "homeMoveCash": 0}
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
        def pick(pg, w, t):
            if w < 600: pg.get_by_label("Choose a tab").select_option(label=t)
            else: pg.locator("button.tab", has_text=re.compile(r"^\s*" + re.escape(t) + r"\s*$", re.I)).first.click()
            pg.wait_for_timeout(350)
        cx, pg = start(1280); pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200)
        o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]")
        names = [x.strip() for x in pg.locator("button.tab").all_inner_texts()]
        if len(names) < 20: pg.get_by_text("SHOW ALL TABS").first.click(); pg.wait_for_timeout(300); names = [x.strip() for x in pg.locator("button.tab").all_inner_texts()]
        pick(pg, 1280, next(n for n in names if n.lower() == "monte carlo")); s = pg.locator("input[type=range][max='300000'][step='5000']")
        o["slider"] = {"value": s.input_value(), "says": s.evaluate("e => e.previousElementSibling.lastElementChild.textContent")}
        pick(pg, 1280, next(n for n in names if n.lower() == "my data")); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(1000)
        store = [[k, json.dumps({**json.loads(v), **PLAN}) if "portfolio" in k else v] for k, v in pg.evaluate("Object.entries(localStorage)")]; cx.close()
        for w in (1280, 390, 360, 320):
            cx, pg = start(w, store); r = {"tabs": 0, "sideways": [], "notes": [], "outside": 0}
            tabs = pg.evaluate("[...document.querySelectorAll('select[aria-label=\"Choose a tab\"] option')].map(x => x.textContent)") if w < 600 else [x.strip() for x in pg.locator("button.tab").all_inner_texts()]
            if len(tabs) < 20:
                pg.locator("button", has_text=re.compile("SHOW ALL TABS|ALL", re.I)).first.click(); pg.wait_for_timeout(300)
                tabs = pg.evaluate("[...document.querySelectorAll('select[aria-label=\"Choose a tab\"] option')].map(x => x.textContent)") if w < 600 else [x.strip() for x in pg.locator("button.tab").all_inner_texts()]
            for t in tabs:
                pick(pg, w, t); r["tabs"] += 1
                if pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"): r["sideways"].append(t)
                q = pg.locator("[data-dc-start-note]")
                if q.count():
                    r["notes"].append(t); x = q.first.bounding_box(); r["outside"] += 0 if q.count() == 1 and x and x["x"] >= 0 and x["x"] + x["width"] <= w + 1 and x["height"] > 10 else 1
            r["buttons"] = pg.locator("button.rbtn").count(); r["errors"] = pg.bad; o["at"][str(w)] = r; cx.close()
        b.close()
    return o
if __name__ == "__main__":
    try: print(json.dumps(main()))
    except Exception as e: print(json.dumps({"error": str(e)[:600]}))
