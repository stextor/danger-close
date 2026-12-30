#!/usr/bin/env python3
"""unspent_income_page.py — for t135 §P (v6.72), on the built page in Chromium: a couple with a $4,000 pension and $55,200 of Social Security who spend $6,700 a month, at
four widths. On the Roth and Monte Carlo tabs: the line that says what income above spending pays, its size and place, sideways scroll, and page errors. Prints one JSON line.
usage: python3 unspent_income_page.py <built index.html>"""
import json, re, sys
from playwright.sync_api import sync_playwright
PLAN = {"asOf": "2027-01-04", "dobA": "1958-06-01", "dobB": "1960-03-01", "retireYear": 2027, "retireYearB": 2027, "homeMoveCash": 0,
        "incomeStreams": [{"label": "none", "type": "rental", "monthly": 0, "start": "2018-01", "end": "2019-01", "owner": "A", "cola": False}]}
LIVING = [{"cat": "Other", "label": "Living", "amount": 6700, "freq": "monthly", "start": "2015-01", "end": "2060-12", "deductible": False, "phase": "post"}]
LINE = """e => { const r = document.createRange(); r.selectNodeContents(e); const t = [...r.getClientRects()], w = window.innerWidth;
  return { says: e.textContent, inside: t.length > 0 && t.every(x => x.left >= 0 && x.right <= w + .5 && x.height > 0), px: parseFloat(getComputedStyle(e).fontSize), lines: new Set(t.map(x => Math.round(x.top))).size }; }"""
def plan(v):
    p = {**json.loads(v), **PLAN}; s = dict(p.get("incomeSources") or {}); q = s.get("pension")
    s["pension"] = {**q, "amount": 4000, "monthly": 4000} if isinstance(q, dict) else 4000; p["incomeSources"] = s
    return json.dumps(p)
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
            get = lambda: pg.evaluate("[...document.querySelectorAll('select[aria-label=\"Choose a tab\"] option')].map(x => x.textContent)") if w < 600 else [x.strip() for x in pg.locator("button.tab").all_inner_texts()]
            if len(get()) < 20: pg.locator("button", has_text=re.compile("SHOW ALL TABS|ALL", re.I)).first.click(); pg.wait_for_timeout(300)
            if w < 600: pg.get_by_label("Choose a tab").select_option(label=next(x for x in get() if x.strip().upper() == t))
            else: pg.locator("button.tab", has_text=re.compile(r"^\s*" + re.escape(t) + r"\s*$", re.I)).first.click()
        cx, pg = start(1280); pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1200)
        o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]")
        pick(pg, 1280, "MY DATA"); pg.wait_for_timeout(300); pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(1000)
        kept = pg.evaluate("Object.entries(localStorage)"); cx.close()
        store = [[k, plan(v) if "portfolio" in k else json.dumps(LIVING) if "expenses" in k else v] for k, v in kept]
        for w in (1280, 390, 360, 320):
            cx, pg = start(w, store); r = {"tabs": {}}
            for t in ("ROTH", "MONTE CARLO"):
                pick(pg, w, t); pg.wait_for_timeout(2500); q = pg.locator("[data-dc-unspent-note]"); n = q.count()
                r["tabs"][t] = {"count": n, "sideways": pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"), **(q.first.evaluate(LINE) if n else {})}
            r["errors"] = pg.bad; o["at"][str(w)] = r; cx.close()
        b.close()
    return o
if __name__ == "__main__":
    try: print(json.dumps(main()))
    except Exception as e: print(json.dumps({"error": str(e)[:600]}))
