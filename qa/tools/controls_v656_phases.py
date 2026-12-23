#!/usr/bin/env python3
"""controls_v656_phases.py — negative controls for t119 (docs/SCOPE_D84_INCOME_PHASES.md; D-84). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v656.jsx (each target occurs exactly once), rebuilds qa/app_v656.mjs and qa/dom_v656.cjs as mk_runfolder.sh builds
  them, runs t119 on the v656 leg (T119_SECTIONS limits it to the sections the control reads), then RESTORES the three files and hash-checks them.
Run from the ROOT of a COPY of a v655 -> v656 run folder:  python3 qa/tools/controls_v656_phases.py [K1 ...]
    K1  spouse B's claim left out of the events ................................................................ A-1, B-3
    K2  a card's income through _incAt again (every check, started or not) ..................................... A-3, B-4
    K3  the spousal top-ups counted in full from the first card ................................................. A-4, B-11
    K4  every card at the pre-Medicare spending ................................................................. B-2, B-4
    K5  the gap at the pre-Medicare spending throughout (v6.55) ................................................. A-5, B-6
    K6  the steady sentence dated at spouse A's claim again ..................................................... A-6, B-7
    K7  "ALL INCOME ACTIVE" from the last Medicare month, whatever has started ................................... B-5
    K8  the first card runs to spouse A's claim (the overlap back) .............................................. B-3
    K9  §13's v6.56 note removed ................................................................................ D-1
    K10 an engine changed (computeTaxPlan) ...................................................................... C-2
    K11 the old label when spouse B's check has not started ("NO B MEDICARE") ................................. B-5
    K12 the gap's description names spouse B's claim, not her Medicare ........................................ B-12
    C0  unmutated .................................................................................................. t119 passes
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v656.jsx"); MOD = os.path.join(QA, "app_v656.mjs"); DOM = os.path.join(QA, "dom_v656.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t119_income_phases.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(QA, "dom_entry_v656.jsx"),
          os.path.join(QA, "dom_v655.cjs"), os.path.join(ROOT, "v655.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v655 -> v656 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
_i = ORIG.find("<li><strong>The Income tab\u2019s phases when a claim comes late (v6.56).</strong>")
_j = ORIG.find("</li>", _i) + 5 if _i >= 0 else -1
NOTE_LI = ORIG[_i:_j] + "\\n      " if _i >= 0 else "<missing>"
EV = "[retireYM, ssAYM, ssBYM, medLastYM].filter(Number.isFinite)"
M = {
 "C0": ("unmutated", [], ["-"], "A,B,C,D"),
 "K1": ("B's claim not an event", [(EV, "[retireYM, ssAYM, medLastYM].filter(Number.isFinite)")], ["A-1", "B-3"], "A,B"),
 "K2": ("income through _incAt", [("const income = _incStartedAt(from), expenses", "const income = _incAt(from) + _stAt(from), expenses")], ["A-3", "B-4"], "A,B"),
 "K3": ("top-ups in full", [("+ spousalTopUpsAt(ym) + _penAt(ym) + _stAt(ym);", "+ _topIncS + _penAt(ym) + _stAt(ym);")], ["A-4", "B-11"], "A,B"),
 "K4": ("pre-Medicare spending everywhere", [("expenses = med ? POST_MONTHLY_FULL : POST_MONTHLY_EARLY;", "expenses = POST_MONTHLY_EARLY;")], ["B-2", "B-4"], "B"),
 "K5": ("the gap at pre-Medicare spending", [("const _gapMo = (m) => m >= medLastYM ?", "const _gapMo = (m) => m >= Infinity ?")], ["A-5", "B-6"], "A,B"),
 "K6": ("the sentence at A's claim", [("({fmtYM(_phEvents[_phEvents.length - 1])}+)", "({fmtMonYr(_tlInc.ssA_date)}+)")], ["A-6", "B-7"], "A,B"),
 "K7": ("ALL INCOME from Medicare", [("const all = aOn && bOn && med;", "const all = med;")], ["B-5"], "B"),
 "K8": ("the overlap back", [("const to = k + 1 < _phEvents.length ? _phEvents[k + 1] : null;", "const to = k + 1 < _phEvents.length ? Math.max(_phEvents[k + 1], k === 0 ? ssAYM : 0) : null;")], ["B-3"], "B"),
 "K9": ("§13's v6.56 note removed", [(NOTE_LI, "")], ["D-1"], "D"),
 "K11": ("the old label for B's missing check", [(": !bOn ? `PHASE — ${_A} SS ACTIVE, NO ${_B} SS OR MEDICARE YET`", ": !bOn && ssBYM < medLastYM ? `PHASE — ${_A} SS ACTIVE, NO ${_B} SS OR MEDICARE YET`")], ["B-5"], "B"),
 "K12": ("the gap's description loses its second rate's reason", [(": r.from === medLastYM ? (_singleInc ? \" from Medicare\" : ` from ${nB}'s Medicare`) : ` from ${nB}'s claim`)", ": ` from ${nB}'s claim`)")], ["B-12"], "B"),
 "K10": ("an engine changed", [("function computeTaxPlan(", "function computeTaxPlan(/* K10 */")], ["C-2"], "C"),
}
cid = lambda l: (re.match(r"  ✗ ([A-Z]-[A-Za-z0-9_]+)\b", l) or [None, None])[1]
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
WATCH = (SRC, MOD, DOM); BEFORE = tuple(md5(p) for p in WATCH)
def build():
    subprocess.run(["bash", os.path.join(QA, "mk_testable.sh"), "v656"], cwd=ROOT, capture_output=True, text=True, check=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v656.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic",
                    "--outfile=qa/dom_v656.cjs", "--log-level=error"], cwd=ROOT, capture_output=True, text=True, check=True)
def run(label):
    desc, pairs, want, secs = M[label]
    try:
        if pairs:
            text = ORIG
            for old, new in pairs:
                if text.count(old) != 1: return f"{label} TARGET occurs {text.count(old)}x (must be 1) — control INVALID"
                text = text.replace(old, new)
            open(SRC, "w", encoding="utf-8").write(text); build()
        env = dict(os.environ, T119_SECTIONS=secs)
        r = subprocess.run(["node", "t119_income_phases.mjs", "v656"], cwd=QA, capture_output=True, timeout=5400, env=env)
        out = r.stdout.decode("utf-8", "replace"); tally = re.search(r"t119 SUITE \(v656\): (\d+) passed, (\d+) failed", out)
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
