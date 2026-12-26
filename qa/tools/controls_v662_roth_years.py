#!/usr/bin/env python3
"""controls_v662_roth_years.py — negative controls for t125 (docs/SCOPE_ROTH_BY_YEAR.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v662.jsx (the target occurs exactly once), rebuilds qa/app_v662.mjs and qa/dom_v662.cjs as mk_runfolder.sh builds them, runs
  t125 on the v662 leg, then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v661 -> v662 run folder:  python3 qa/tools/controls_v662_roth_years.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v662.jsx"); MOD = os.path.join(QA, "app_v662.mjs"); DOM = os.path.join(QA, "dom_v662.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t125_roth_by_year.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v661.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v661 -> v662 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
PAGE = os.path.join(ROOT, "index.html"); PAGE0 = open(PAGE, encoding="utf-8").read()   # §P types into the built page, so its two controls edit that
PAGE_NEW = {'K53': 'onMouseDown:()=>{}', 'K55': 'onClick:()=>{false&&\\2===null&&setTimeout(', 'K54': '\\1.key==="Enter"?('}
_i = ORIG.find("<li><strong>A Roth amount for each year (v6.62).</strong>")
NOTE_LI = ORIG[_i:ORIG.find("</li>", _i) + 5] if _i >= 0 else "<missing>"
# label: (what, unused, old, new, checks that must go red)
M = {
 "C0": ("unmutated", None, None, None, []),
 "K1": ("every year reads the every-year amount", None, "(a.byYear && a.byYear[y] != null ? a.byYear[y] : a.all || 0)", "(a.all || 0)", ["A-1", "C-2", "C-3"]),
 "K2": ("a typed $0 reads as not set", None, "(a.byYear && a.byYear[y] != null ? a.byYear[y] : a.all || 0)", "(a.byYear && a.byYear[y] || a.all || 0)", ["A-1"]),
 "K3": ("Engine C on the first year's amount", None, "? convFor(rothAmount, yr) : 0, Math.max(0, _rmdBaseA", "? convFor(rothAmount, _retireYr) : 0, Math.max(0, _rmdBaseA", ["C-3"]),
 "K4": ("Engine D's holdings on last year's amount", None, "Math.min(convFor(rothAmount, yr), _bucketConvCap)", "Math.min(convFor(rothAmount, yr - 1), _bucketConvCap)", ["C-3"]),
 "K5": ("Engine D's Other-account IRA on the first year's", None, "Math.min(convFor(rothAmount, yr) - convBuckets_y, _sleeveConvCap)", "Math.min(convFor(rothAmount, retireYear) - convBuckets_y, _sleeveConvCap)", ["C-3"]),
 "K6": ("Engine B on next year's amount", None, "const conv = (yr) => (yr >= _retireYr && yr <= _ladderEnd) ? convFor(rothAmount, yr) : 0;", "const conv = (yr) => (yr >= _retireYr && yr <= _ladderEnd) ? convFor(rothAmount, yr + 1) : 0;", ["C-1", "C-3"]),
 "K7": ("Engine A on the first year's amount", None, "Math.min(convFor(policy.amount, yr), headroomTrad)", "Math.min(convFor(policy.amount, P.retireYr), headroomTrad)", ["C-3", "D-2"]),
 "K8": ("the page's ladder on the first year's amount", None, "Math.min(convFor(rothAmount, year), _capA + _capB)", "Math.min(convFor(rothAmount, retireYear), _capA + _capB)", ["F-4"]),
 "K9": ("a level table adds a cent", None, "? (a.byYear && a.byYear[y] != null ?", "? .01 + (a.byYear && a.byYear[y] != null ?", ["B-1"]),
 "K10": ("the amounts are never written to the saved plan", None, "    p.rothPlan = plan;\n    await window.storage.set(STORAGE_KEYS.portfolio, JSON.stringify(p));\n", "", ["F-5"]),
 "K11": ("the whole plan in memory is written", None, "    p.rothPlan = plan;\n", "    Object.assign(p, PORTFOLIO);\n", ["F-5"]),
 "K12": ("the example itself is edited", None, "PORTFOLIO = { ...PORTFOLIO, rothPlan: plan };", "PORTFOLIO.rothPlan = plan;", ["F-31"]),
 "K13": ("a stored plan that could not be read taken as this one", None, "PLAN_IS_STORED = false; PLAN_REFUSED = false;   // v6.62: true below", "PLAN_REFUSED = false;   // v6.62: true below", ["F-32"]),
 "K14": ("a wiped plan still taken as saved", None, "  PLAN_IS_STORED = false;   // v6.62 (D-92): amounts typed", "  // v6.62 (D-92): amounts typed", ["F-29"]),
 "K15": ("a loaded plan not taken as saved", None, "    PLAN_IS_STORED = !!portfolio; PLAN_STAMP = await storedStamp();   // v6.62 (D-92)\n", "", ["F-2", "F-5"]),
 "K16": ("a saved amount below $0 let through", None, "Math.min(ROTH_AMOUNT_MAX, Math.max(0, Math.round(n)))", "Math.min(ROTH_AMOUNT_MAX, Math.round(n))", ["A-5", "F-15"]),
 "K17": ("what was mended is not said", None, "      _adj.push(...c.said);\n", "", ["F-15"]),
 "K18": ("an old draft puts old amounts back", None, "const _dp = _same && PORTFOLIO &&", "const _dp = false && PORTFOLIO &&", ["F-27"]),
 "K19": ("the page opens at $70,000 whatever is saved", None, "useState(() => rothPlanOf(PORTFOLIO))", "useState(() => rothPlanOf(null))", ["F-10", "F-11"]),
 "K20": ("the every-year box leaves the typed years", None, "setRoth({ all: n, byYear: {} },", "setRoth({ all: n, byYear: rothAmount.byYear },", ["F-17"]),
 "K21": ("undo on the page only", None, "if (last) { setRoth(last.plan); setRothUndo(", "if (last) { setRothAmount(last.plan); setRothUndo(", ["F-18"]),
 "K22": ("a copy rounds up", None, "byYear[y] = Math.floor((r.convByYr[y] || 0) + 1e-6)", "byYear[y] = Math.ceil((r.convByYr[y] || 0) + 1e-6)", ["F-19"]),
 "K23": ("a copy clears the years not shown", None, "const byYear = { ...rothAmount.byYear };", "const byYear = {};", ["F-23b"]),
 "K24": ("each keystroke applies", None, "onChange={e => { typing.current = true; setTyped(e.target.value); }}", "onChange={e => { typing.current = true; setTyped(e.target.value); const n = parseRothAmount(e.target.value); if (n !== null) onCommit(n); }}", ["F-6"]),
 "K25": ("an empty box means $0", None, "  if (!m || (!m[3] &&", "  if (String(t).trim() === \"\") return 0;\n  if (!m || (!m[3] &&", ["A-2", "F-6"]),
 "K26": ("Escape applies", None, "reselect.current = true; drop(); } }}", "reselect.current = true; apply(); } }}", ["F-6"]),
 "K27": ("a year that converts less says nothing", None, "return _less.length > 0 && (", "return false && (", ["F-25"]),
 "K28": ("the one-spouse years a year late", None, "Math.min(_endARoth, _endBRoth) + 1;", "Math.min(_endARoth, _endBRoth) + 2;", ["F-24"]),
 "K29": ("a $0 year raises the December alarm", None, "else if (!(_amtNow > 0)) {", "else if (false) {", ["G-1"]),
 "K30": ("a plan that converts nothing raises it", None, "else if (_next === null) {", "else if (false) {", ["G-5"]),
 "K31": ("the reminder names no amount", None, "on the Roth tab (${_say.any", "on the Roth tab (${false", ["G-4"]),
 "K32": ("Ask AI not told the years", None, "`Roth conversions by year, the amounts these results ran at: ${_aiRoth.runs}`", "`Roth conversions of ${_aiRoth.short}`", ["F-9"]),
 "K33": ("the Monte Carlo not re-run on the amounts", None, "  }, [scenarioPreset, ssCut, rothAmount, qcdAnnual, taxYield]); // v6.20: the three tax", "  }, [scenarioPreset, ssCut, qcdAnnual, taxYield]); // v6.20: the three tax", ["F-8"]),
 "K34": ("a slider sentence back on the Taxes tab", None, "column is driven by the Roth tab's amounts (currently", "column is driven by the Roth-tab slider (currently", ["E-7", "F-7"]),
 "K35": ("an engine compares the raw amount", None, "? convFor(rothAmount, yr) : 0;\n", "&& rothAmount !== 0 ? convFor(rothAmount, yr) : 0;\n", ["E-1"]),
 "K36": ("the page reads the every-year amount where it means any year", None, "const _nothingConverts = rothSay.any &&", "const _nothingConverts = rothAmount.all > 0 &&", ["E-1"]),
 "K37": ("the page's words read one year", None, "const v = ys.length ? ys.map(y => Number(convFor(a, y)) || 0) :", "const v = ys.length ? ys.map(() => Number(convFor(a, ys[0])) || 0) :", ["A-3", "F-3"]),
 "K38": ("the opening amount changed", None, "const ROTH_OPENING_AMOUNT = 70000;", "const ROTH_OPENING_AMOUNT = 60000;", ["A-7", "F-1"]),
 "K39": ("the row not named for a varying plan", None, "_cur.level ? _cur.short.toUpperCase() : \"BY YEAR\"", "_cur.short.toUpperCase()", ["B-3"]),
 "K40": ("§13's note removed", None, NOTE_LI, "", ["H-1"]),
 "K41": ("a figure moved on another tab", None, "const rfRate = 0.04;", "const rfRate = 0.03;", ["F-33"]),
 "K42": ("the break-even card tied to the every-year amount", None, "{rothSay.any && curRes && noneRes && (", "{rothAmount.all > 0 && curRes && noneRes && (", ["E-1", "F-19"]),
 "K44": ("no warning after a copy", None, "{last && last.copied && rothSay.any && (", "{false && (", ["F-19"]),
 "K45": ("a draft takes another plan's amounts", None, "const _dp = _same && PORTFOLIO &&", "const _dp = PORTFOLIO &&", ["F-27b"]),
 "K46": ("a second copy forgets the typed amounts", None, "const last = u[u.length - 1], on = last && last.after === rothAmount;", "const last = u[u.length - 1], on = false; if (last) return [{ plan: rothAmount, what: replaced, copied, after: next }];", ["F-20b"]),
 "K47": ("amounts written into another window's plan", None, "if (!got || !got.value || await storedStamp() !== PLAN_STAMP) return", "if (!got || !got.value) return", ["F-25c"]),
 "K48": ("a refused save called saved", None, ".catch(() => \"failed\")", ".catch(() => \"saved\")", ["F-25c"]),
 "K49": ("an entry refused in silence", None, "else if (typed.trim() !== \"\") onRefuse(typed.trim());", "", ["F-25b"]),
 "K50": ("an amount over the most capped", None, "n <= ROTH_AMOUNT_MAX ? n : null", "Math.min(ROTH_AMOUNT_MAX, n)", ["A-2", "F-25b"]),
 "K51": ("a plan with no conversion years told its amounts are $0", None, "if (tl.rothLadderStart > tl.rothLadderEnd) { state = \"future\";", "if (false) { state = \"future\";", ["G-7"]),
 "K52": ("passed years not marked", None, "(y < _tlRoth.asOfYear ? \" · past\" : \"\")", "\"\"", ["F-26b"]),
 "K53": ("the page's own box: a click in it does not select (index.html)", None, "PAGE", "onMouseDown:(\\w+)=>\\{!(\\w+)\\.current&&(\\w+)===null&&document\\.activeElement===\\1\\.target&&\\(\\1\\.preventDefault\\(\\),\\1\\.target\\.select\\(\\)\\)\\}", ["P-1c"]),
 "K55": ("the page's own box: a tap in it does not select (index.html)", None, "PAGE", "onClick:\\(\\)=>\\{(\\w+)\\.current&&(\\w+)===null&&setTimeout\\(", ["P-7"]),
 "K56": ("a refused Save & Apply called saved", None, "PLAN_REFUSED = _done.some(t => t.status === \"rejected\");", "", ["F-25e"]),
 "K57": ("another window's amounts written over", None, " || JSON.stringify(p.rothPlan ?? null) !== ROTH_STORED", "", ["F-25d"]),
 "K58": ("the warning back after a copy of no conversions", None, "r.key === \"none\" ? null : r.label", "r.label", ["F-20c"]),
 "K59": ("the sentence about an added year on a plan with no years", None, "{_yrs.length > 0 && <span data-dc-roth-unset>", "{<span data-dc-roth-unset>", ["F-26a"]),
 "K54": ("the page's own box: Enter does not select (index.html)", None, "PAGE", "(\\w+)\\.key===\\\"Enter\\\"\\?\\((\\w+)\\.current=!0,", ["P-1b"]),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM, PAGE); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v662"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v662.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v662.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, c, old, new, want = M[label]
    try:
        if old == "PAGE":
            if len(re.findall(new, PAGE0)) != 1: return f"{label} PAGE TARGET occurs {len(re.findall(new, PAGE0))}x (must be 1) — control INVALID"
            open(PAGE, "w", encoding="utf-8").write(re.sub(new, PAGE_NEW[label], PAGE0))
        elif old is not None:
            i, j = 0, len(ORIG); part = ORIG
            if part.count(old) != 1: return f"{label} TARGET occurs {part.count(old)}x (must be 1) — control INVALID"
            open(SRC, "w", encoding="utf-8").write(ORIG[:i] + part.replace(old, new) + ORIG[j:]); build()
        r = subprocess.run(["node", "t125_roth_by_year.mjs", "v662"], cwd=QA, capture_output=True, timeout=1500,
                           env={**os.environ, **({"T125_SECTIONS": ",".join(sorted({w[0] for w in want}))} if want else {}), **({} if "F-33" in want or not want else {"T125_NODUMP": "1"})})   # only the sections the control names
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t125 SUITE \(v662\): (\d+) passed, (\d+) failed", out)
        if label == "C0": return f"C0 {'OK' if r.returncode == 0 and tally and tally.group(2) == '0' else 'BAD'} unmutated: {tally.group(0) if tally else 'no tally'}"
        if not tally: return f"{label} CRASHED — {desc}: {r.stderr.decode('utf-8', 'replace')[-300:]}"
        got = [cid(l) or l.strip()[:60] for l in out.splitlines() if l.startswith("  ✗ ")]
        hit = [w for w in want if w in got]
        return f"{label} {'FIRED' if len(hit) == len(want) else ('PARTIAL' if hit else 'SILENT')} — {desc}: want {want}, red {got}"
    finally:
        if old == "PAGE": open(PAGE, "w", encoding="utf-8").write(PAGE0)
        elif old is not None: open(SRC, "w", encoding="utf-8").write(ORIG); build()
labels = sys.argv[1:] or list(M.keys())
res = []
for l in labels:
    res.append(run(l)); print(res[-1], flush=True)
after = tuple(md5(p) for p in WATCH)
print("files restored:", "YES" if after == BEFORE else f"NO — {BEFORE} vs {after}")
bad = [x for x in res if not (x.startswith("C0 OK") or " FIRED " in x)]
sys.exit(1 if bad or after != BEFORE else 0)
