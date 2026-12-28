#!/usr/bin/env python3
"""plan_facts_page.py — the date a plan is saved under, the guided setup's boxes and a plan that ends early, in Chromium, for t131 §P (v6.68). It sets the clock and the
time zone, saves a plan by each of the three doors and reads the date stored; types blank and impossible ages with a keyboard and presses NEXT; opens every tab of plans
that end before they retire; then looks at three phone widths, by touch. Prints one line of JSON; reads nothing but the page it is given.
usage: python3 plan_facts_page.py <index.html>"""
import datetime, json, os, sys, zoneinfo
sys.dont_write_bytecode = True
from aca_page import OVERLAP
o = {"footer": "", "dates": [], "stops": [], "built": None, "review": "", "early": [], "back": {}, "phone": []}
PLAN = "() => { const k = Object.keys(localStorage).find(k => /portfolio/.test(k)); return k ? JSON.parse(localStorage[k]) : null; }"
def main():
    from playwright.sync_api import sync_playwright
    page = os.path.abspath(sys.argv[1])
    with sync_playwright() as p:
        b = p.chromium.launch()
        def gate(pg):
            pg.wait_for_timeout(700)
            if pg.locator("#dc-dg-check").count() and pg.locator("#dc-dg-check").is_visible(): pg.check("#dc-dg-check"); pg.click("#dc-dg-accept"); pg.wait_for_timeout(250)
        def start(store=None, clock=None, **kw):
            cx = b.new_context(**({"viewport": {"width": 1280, "height": 1000}} | kw)); cx.route("**/fonts.g*/**", lambda r: r.abort())
            if store: cx.add_init_script("if(!sessionStorage.s){sessionStorage.s=1;for(const [k,v] of " + json.dumps(store) + ")localStorage[k]=v;}")
            pg = cx.new_page()
            if clock: pg.clock.set_fixed_time(clock)
            pg.goto("file://" + page); gate(pg); return cx, pg
        def example(pg): pg.get_by_text("Use example data", exact=False).first.click(); pg.wait_for_timeout(1000)
        def tab(pg, t): pg.locator("button.tab", has_text=t).first.click(); pg.wait_for_timeout(500)
        def save(pg): pg.locator("button", has_text="SAVE & APPLY").last.click(); pg.wait_for_timeout(900)
        def key(pg, e, v): e.scroll_into_view_if_needed(); e.click(); pg.keyboard.press("Control+A"); pg.keyboard.press("Delete"); pg.keyboard.type(v, delay=10)
        nx = lambda pg: (pg.locator("button", has_text="NEXT").click(), pg.wait_for_timeout(120))
        box = lambda pg, i: pg.locator("input[type=number]").nth(i)
        money = lambda pg, i, v: pg.locator("input[inputmode=decimal]").nth(i).fill(v)
        need = lambda pg: pg.locator("[data-dc-wizard-needs]").inner_text() if pg.locator("[data-dc-wizard-needs]").count() else ""
        step = lambda pg: pg.evaluate("(document.body.innerText.match(/STEP (\\d) OF 6/) || [])[1]")
        def finish(pg):
            money(pg, 0, "900,000"); nx(pg); money(pg, 0, "3,100"); nx(pg); money(pg, 0, "7,500"); money(pg, 1, "6,500"); nx(pg)
            r = " ".join(pg.evaluate("(document.body.innerText.match(/Review[\\s\\S]{0,330}/i) || [''])[0]").split()); pg.locator("button", has_text="BUILD MY PLAN").click(); pg.wait_for_timeout(900); return r
        # 1 · the date, by the clock on the wall: on both sides of midnight at a year's end, and where UTC is a day behind or ahead
        for zone, moments in (("America/New_York", ((2026, 12, 31, 19, 30), (2027, 1, 1, 0, 10))), ("Asia/Tokyo", ((2027, 1, 1, 8, 0), (2026, 9, 30, 23, 50))), ("Pacific/Honolulu", ((2026, 6, 30, 14, 30), (2026, 12, 31, 23, 50))), ("Europe/London", ((2026, 7, 1, 0, 20), (2026, 12, 31, 23, 50)))):
            for m in moments:
                t = datetime.datetime(*m, tzinfo=zoneinfo.ZoneInfo(zone)); want = t.strftime("%Y-%m-%d"); utc = t.astimezone(datetime.timezone.utc).strftime("%Y-%m-%d")
                for door in ("my data", "start fresh", "guided"):
                    cx, pg = start(clock=t, timezone_id=zone); pg.on("dialog", lambda d: d.accept())
                    if door == "my data": example(pg); tab(pg, "my data"); save(pg)
                    elif door == "start fresh": pg.locator("button", has_text="START FRESH").first.click(); pg.wait_for_timeout(900)
                    else: pg.locator("button", has_text="GUIDED").first.click(); pg.wait_for_timeout(200); nx(pg); nx(pg); finish(pg)
                    s = pg.evaluate(PLAN); o["dates"].append({"zone": zone, "door": door, "want": want, "utc": utc, "got": s and s.get("asOf")}); cx.close()
        # 2 · the guided setup, by keyboard
        cx, pg = start(); pg.locator("button", has_text="GUIDED").first.click(); pg.wait_for_timeout(250)
        for i, right in ((0, "1964"), (1, "1966")):
            for v in ("", "64", "1970.5"):
                key(pg, box(pg, i), v); nx(pg); w = need(pg); st = step(pg); key(pg, box(pg, i), right); o["stops"].append({"box": "birth %d" % i, "typed": v, "stopped": st == "1", "said": "four-digit birth year" in w and w.count("⚠") == 1, "on": need(pg) == ""})
        nx(pg)
        for i, right in ((1, "88"), (2, "90")):
            for v in ("", "8", "87.5"):
                key(pg, box(pg, i), v); nx(pg); w = need(pg); st = step(pg); key(pg, box(pg, i), right); o["stops"].append({"box": "age %d" % i, "typed": v, "stopped": st == "2", "said": "whole plan-to age from 50 to 120" in w and w.count("⚠") == 1, "on": need(pg) == ""})
        nx(pg); o["review"] = finish(pg); s = pg.evaluate(PLAN); o["built"] = {"leA": s.get("lifeExpA"), "leB": s.get("lifeExpB")}; cx.close()
        # 3 · plans that end early: every tab
        cx, pg = start(); example(pg); o["footer"] = pg.evaluate("(document.body.innerText.match(/DANGER CLOSE v[\\d.]+ .{0,20}/) || [''])[0]"); tab(pg, "my data"); save(pg); K = pg.evaluate("Object.entries(localStorage)"); cx.close()
        def variant(ch): return [[k, json.dumps({**json.loads(v), **ch}) if "portfolio" in k else v] for k, v in K]
        BROKEN = "document.body.innerText.includes('Something went wrong')"
        for nm, ch, plus in (("one person to 64", {"single": True, "lifeExpA": 64}, 0), ("a couple to 64 and 62", {"lifeExpA": 64, "lifeExpB": 62}, 0), ("one person to 65, +1 YEAR", {"single": True, "lifeExpA": 65}, 1), ("over before it begins", {"single": True, "lifeExpA": 60, "retireYear": 2020}, 0)):
            cx, pg = start(variant(ch)); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)[:120]))
            if plus: pg.locator("button.rbtn").nth(2).click(); pg.wait_for_timeout(400)
            names = [x.strip().lower() for x in pg.locator("button.tab").all_inner_texts()]; bad = []; msg = 0
            for i, n in enumerate(names):
                if pg.locator("button.tab").count() <= i: bad.append(n + ": no tabs"); break
                pg.locator("button.tab").nth(i).click(); pg.wait_for_timeout(350); t = pg.evaluate("document.body.innerText")
                if pg.evaluate(BROKEN) or any(w in t for w in ("NaN", "undefined", "Infinity")): bad.append(n)
                msg += pg.locator("[data-dc-plan-ends-early]").count()
            o["early"].append({"case": nm, "tabs": len(names), "message": msg, "bad": bad + errs})
            if nm == "one person to 64":
                tab(pg, "taxes"); pg.reload(); pg.wait_for_timeout(1200); gate(pg); o["back"]["reload"] = pg.locator("[data-dc-plan-ends-early]").count() == 1 and pg.evaluate(PLAN)["lifeExpA"] == 64
                pg.locator("[data-dc-plan-ends-early] button").click(); pg.wait_for_timeout(500); key(pg, pg.locator("label", has_text="Plan to age").first.locator("xpath=following-sibling::input").first, "88"); save(pg); tab(pg, "taxes")
                o["back"]["fixed"] = pg.locator("[data-dc-plan-ends-early]").count() == 0 and not pg.evaluate(BROKEN) and pg.evaluate(PLAN)["lifeExpA"] == 88
            cx.close()
        # 4 · phones, by touch: the setup's request, then the message
        for w in (320, 390, 430):
            r = {"width": w, "sideways": False, "overlaps": [], "press": 0}
            def look(pg): r["sideways"] = r["sideways"] or pg.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1"); r["overlaps"] += pg.evaluate(OVERLAP)
            cx, pg = start(viewport={"width": w, "height": 800}, has_touch=True, is_mobile=True, device_scale_factor=2); pg.locator("button", has_text="GUIDED").first.tap(); pg.wait_for_timeout(300); box(pg, 0).fill(""); box(pg, 1).fill("64"); pg.locator("button", has_text="NEXT").tap(); pg.wait_for_timeout(200)
            if need(pg).count("⚠") != 2: r["overlaps"].append("no request")
            look(pg); cx.close()
            cx, pg = start(variant({"lifeExpA": 64, "lifeExpB": 62}), viewport={"width": w, "height": 800}, has_touch=True, is_mobile=True, device_scale_factor=2); sel = pg.locator("select[aria-label='Choose a tab']"); sel.select_option("taxes"); pg.wait_for_timeout(500); look(pg)
            r["menu"] = sel.input_value(); e = pg.locator("[data-dc-plan-ends-early] button"); e.scroll_into_view_if_needed(); r["press"] = round(e.bounding_box()["height"]); e.tap(); pg.wait_for_timeout(500)
            if sel.input_value() != "mydata": r["overlaps"].append("the button did not open My Data")
            o["phone"].append(r); cx.close()
        b.close()
try: main()
except Exception as e: o["error"] = repr(e)[:400]
print(json.dumps(o))
