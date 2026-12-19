#!/usr/bin/env python3
"""controls_v652_pension.py — negative controls for t115 (docs/SCOPE_D81_PENSION_TODAYS_DOLLARS.md; D-81). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v652.jsx (each target occurs exactly once), rebuilds qa/app_v652.mjs and qa/dom_v652.cjs as mk_runfolder.sh builds
  them, runs t115 on the v652 leg (T115_SECTIONS limits it to the sections the control reads; §C and §D compare with v6.51's rendered tabs and
  are the slow ones), then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v651 -> v652 run folder:  python3 qa/tools/controls_v652_pension.py [K1 ...]
    K1  the helper does not deflate (face at every year) ............................................ A-1, B-1, C-2..C-10, C-12
    K2  the helper deflates past the as-of year's floor (no clamp: a past year raises the pension) ... A-1, B-1
    K3  the helper does not round (a fractional pension) ............................................. A-1, B-1
    K4  the Income tab's months read at face again (a local wrapper) ................................. A-3, C-3
    K5  the Social Security tab's months read at face again (a local wrapper) ........................ A-3, C-4
    K6  the Dashboard's floor at face again ........................................................... A-3, A-4, C-7
    K7  the Stress sentence at face again ............................................................. A-3, A-4, C-10
    K8  the Survivor cases read the year after the death (before and after drift) .................... C-9
    K9  Backtest's coverage line at face again ........................................................ A-3, A-4, C-8
    K10 the Grade tab's Income Floor at face again ..................................................... A-3, A-4, C-5
    K11 an engine (computeTaxPlan) reads the helper .................................................. A-5, D-0
    K12 §13's v6.52 note removed ...................................................................... E-1
    K13 allChecksYear loses its single-plan gate ..................................................... A-2
    K14 the Ranking tab at face ....................................................................... A-3, A-4, C-6
    K15 the Survivor cases at face (an alias of the face amount) ....................................... A-3, C-9
    K16 the Income tab's fixed-income total at face .................................................. A-3, C-2
    K17 the Social Security tab's shortfall card at face .............................................. A-3, C-4b
    C0  unmutated ...................................................................................... t115 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v652.jsx"); MOD = os.path.join(QA, "app_v652.mjs"); DOM = os.path.join(QA, "dom_v652.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t115_pension_todays_dollars.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v652.jsx"),
          os.path.join(QA, "env_dom.mjs"), os.path.join(QA, "dom_v651.cjs")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v651 -> v652 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>The pension in today’s dollars on the display lines (v6.52).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
_k = _j
if _i >= 0 and ORIG[_j:_j + 2] == "\\n":
    _k = _j + 2
    while ORIG[_k] == " ": _k += 1
NOTE_LI = ORIG[_i:_k] if _i >= 0 else "<missing>"
RND = "  return Math.round(p / planDollarFactor(y, tl.asOfYear));"
CLAMP = "  const y = Math.max(Number(yr) || 0, tl.asOfYear);"
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C,D,E"),
 "K1": ("the helper at face", [(RND, "  return Math.round(p / planDollarFactor(tl.asOfYear, tl.asOfYear));")], ["A-1", "B-1", "C-2", "C-4", "C-5", "C-7"], "A,B,C"),
 "K2": ("the helper unclamped", [(CLAMP, "  const y = Number(yr) || 0;")], ["A-1", "B-1"], "A,B"),
 "K3": ("the helper unrounded", [(RND, "  return p / planDollarFactor(y, tl.asOfYear);")], ["A-1", "B-1"], "A,B"),
 "K4": ("the Income tab at face", [("const _penAt = (ym) => pensionTodayAt(Math.floor((ym - 1) / 12), _tlInc);", "const _penAt = (ym) => getPension();")], ["A-3", "C-3"], "A,C"),
 "K5": ("the SS tab's months at face", [("const _penM = m => pensionTodayAt(_mYear(m), _tlSS);", "const _penM = m => pension;")], ["A-3", "C-4"], "A,C"),
 "K6": ("the Dashboard at face", [("pensionTodayAt(allChecksYear(_tlD, retireYear), _tlD)", "getPension()")], ["A-3", "A-4", "C-7"], "A,C"),
 "K7": ("the Stress sentence at face", [("_pen = pensionTodayAt(E.from);", "_pen = getPension();")], ["A-3", "A-4", "C-10"], "A,C"),
 "K8": ("Survivor a year late", [("const _penC = pensionTodayAt(_deathYrC, _tlS);", "const _penC = pensionTodayAt(_deathYrC + 1, _tlS);")], ["C-9"], "C"),
 "K9": ("Backtest's line at face", [("pensionTodayAt(allChecksYear(_tlB, _retireYr), _tlB) * 12", "_pen * 12")], ["A-3", "A-4", "C-8"], "A,C"),
 "K10": ("the Grade tab at face", [("const totalIncome = spouseBSS + pensionTodayAt(allChecksYear(PLAN_TIMELINE, retireYear)) + spouseASS", "const totalIncome = spouseBSS + getPension() + spouseASS")], ["A-3", "A-4", "C-5"], "A,C"),
 "K11": ("an engine reads the helper", [("ordDrawByYr: _ordDrawByYr = {} }) {", "ordDrawByYr: _ordDrawByYr = {} }) {\n  const _k11 = pensionTodayAt(2030);")], ["A-5", "D-0"], "A,D"),
 "K12": ("§13's v6.52 note removed", [(NOTE_LI, "")], ["E-1"], "E"),
 "K13": ("allChecksYear ungated", [("return Math.max(Number(retireYr) || 0, tl.ssA_date.year, tl.single ? 0 : tl.ssB_date.year);", "return Math.max(Number(retireYr) || 0, tl.ssA_date.year, tl.ssB_date.year);")], ["A-2"], "A"),
 "K14": ("the Ranking tab at face", [("const totalGuaranteed = spouseASS + spouseBSS + pensionTodayAt(allChecksYear(PLAN_TIMELINE, retireYear)) + spousalTopUpsSteady();", "const totalGuaranteed = spouseASS + spouseBSS + getPension() + spousalTopUpsSteady();")], ["A-3", "A-4", "C-6"], "A,C"),
 "K15": ("the Survivor cases at face", [("const _penC = pensionTodayAt(_deathYrC, _tlS);", "const _penC = _pen;")], ["A-3", "C-9"], "A,C"),
 "K16": ("the Income total at face", [("_penAll = pensionTodayAt(_allYrInc, _tlInc);", "_penAll = pension;")], ["A-3", "C-2"], "A,C"),
 "K17": ("the SS shortfall at face", [("- _penM(_ppM) -", "- pension -")], ["A-3", "C-4b"], "A,C"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v652"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v652.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v652.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T115_SECTIONS=secs)
        r = subprocess.run(["node", "t115_pension_todays_dollars.mjs", "v652"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t115 SUITE \(v652\): (\d+) passed, (\d+) failed", out)
        if label == "C0": return f"C0 {'OK' if r.returncode == 0 and tally and tally.group(2) == '0' else 'BAD'} unmutated: {tally.group(0) if tally else 'no tally'}"
        if not tally: return f"{label} CRASHED — {desc}: {r.stderr.decode('utf-8', 'replace')[-300:]}"
        got = [cid(l) or l.strip()[:60] for l in out.splitlines() if l.startswith("  ✗ ")]
        hit = [w for w in want if w in got]
        return f"{label} {'FIRED' if len(hit) == len(want) else ('PARTIAL' if hit else 'SILENT')} — {desc}: want {want}, red {got}"
    finally:
        if pairs:
            open(SRC, "w", encoding="utf-8").write(ORIG); build()
labels = sys.argv[1:] or list(M.keys())
res = []
for l in labels:
    res.append(run(l)); print(res[-1], flush=True)
after = tuple(md5(p) for p in WATCH)
print("files restored:", "YES" if after == BEFORE else f"NO — {BEFORE} vs {after}")
bad = [x for x in res if not (x.startswith("C0 OK") or " FIRED " in x)]
sys.exit(1 if bad or after != BEFORE else 0)
