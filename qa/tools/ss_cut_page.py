#!/usr/bin/env python3
"""ss_cut_page.py — for t139 §P (v6.76), on the built page in Chromium: a couple who stop work in 2027, with the Social Security cut switched on at 78% from 2033, at four widths:
sideways scroll and page errors on every tab, and whether the line at the top, each tab's note and each survivor case's line are on the screen.
Prints one JSON line. usage: python3 ss_cut_page.py <built index.html>"""
import json, re, sys
from playwright.sync_api import sync_playwright
PLAN = {"asOf": "2027-01-04", "nameA": "Ann", "nameB": "Bo", "dobA": "1962-06-02", "dobB": "1966-03-02", "retireYear": 2027, "retireYearB": 2027, "homeMoveCash": 0, "salaryB": 0, "laterPayV674": True}
NEW = "[data-dc-ss-cut],[data-dc-ss-cut-head],[data-dc-ss-cut-case]"
def edit(v):
    d = json.loads(v); d.update(PLAN); d["incomeSources"]["ssB"]["plannedAge"] = 63
    d["contributions"].update({"contribPreTaxB": 0, "contribRothB": 0, "spouseBMonthly": 0}); return json.dumps(d)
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
            get = lambda: pg.evaluate("[...document.querySelectorAll('select[aria-label=\"Choose a tab\"] option')].map(x => x.textContent)") if w < 600 else [x.strip() for x in pg.locator("button.tab").all_text_contents()]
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
        store = [[k, edit(v) if "portfolio" in k else v] for k, v in [list(x) for x in pg.evaluate("Object.entries(localStorage)")]]
        key = [k for k, _ in store if "portfolio" in k][0]; store.append([key[:key.index("danger_close:")] + "danger_close:ss_cut_v1", json.dumps({"on": True, "year": 2033, "pct": 78})]); cx.close()
        for w in (1280, 390, 360, 320):
            cx, pg = start(w, store); r = {"tabs": 0, "lines": 0, "sideways": [], "outside": []}
            for t in names(pg, w):
                pick(pg, w, t); r["tabs"] += 1
                if pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"): r["sideways"].append(t)
                q = pg.locator(NEW)
                for i in range(q.count()):
                    r["lines"] += 1; x = q.nth(i).bounding_box()
                    if not (x and x["x"] >= 0 and x["x"] + x["width"] <= w + 1 and x["height"] > 8): r["outside"].append([t, x])
            r["errors"] = pg.bad; o["at"][str(w)] = r; cx.close()
        b.close()
    return o
if __name__ == "__main__":
    try: print(json.dumps(main()))
    except Exception as e: print(json.dumps({"error": str(e)[:600]}))
