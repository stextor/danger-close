#!/usr/bin/env python3
"""controls_v669_months.py — negative controls for t132 (docs/SCOPE_D103_CONTRIB_MONTHS.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v669.jsx (the target occurs exactly once), rebuilds qa/app_v669.mjs and qa/dom_v669.cjs as mk_runfolder.sh builds them, runs
  t132 on the v669 leg, then RESTORES the files and hash-checks them.
Run from the ROOT of a COPY of a v668 -> v669 run folder:  python3 qa/tools/controls_v669_months.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v669.jsx"); MOD = os.path.join(QA, "app_v669.mjs"); DOM = os.path.join(QA, "dom_v669.cjs")
for p in (SRC, MOD, DOM, os.path.join(QA, "t132_contrib_months.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v668.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v668 -> v669 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,E,F,G,H"),
 "K1": ("whole years again", "(y - tl.asOf.year) * 12 - ((tl.asOf.month || 1) - 1))", "(y - tl.asOf.year) * 12)", ["A-1", "A-2", "A-4", "A-7", "B-1", "D-1", "E-1"], "A,B,D,E"),
 "K2": ("counted from the month after the plan's", "(y - tl.asOf.year) * 12 - ((tl.asOf.month || 1) - 1))", "(y - tl.asOf.year) * 12 - (tl.asOf.month || 1))", ["A-1", "B-1", "F-1"], "A,B,F"),
 "K3": ("a year gone by counts below nothing", "return tl && tl.asOf && y > 0 ? Math.max(0, (y - tl.asOf.year)", "return tl && tl.asOf && y > 0 ? Math.max(-999, (y - tl.asOf.year)", ["A-5", "G-6"], "A,G"),
 "K4": ("a fraction of a year counted", "  const y = Math.floor(Number(yr));\n  return tl", "  const y = Number(yr);\n  return tl", ["A-5"], "A"),
 "K5": ("the bonus of the plan's own year counted whole", "n - 1 + Math.max(0, 4 - (tl.asOf.month || 1)) / 3", "n", ["A-2", "A-4", "B-1"], "A,B"),
 "K6": ("the bonus of the plan's own year never counted", "n - 1 + Math.max(0, 4 - (tl.asOf.month || 1)) / 3", "n - 1", ["A-2", "B-1", "F-1"], "A,B,F"),
 "K7": ("a later spouse's first year counted as twelve months", "const m = contribMonthsTo(yr + 1, tl) - contribMonthsTo(yr, tl);", "const m = 12;", ["B-1", "D-1", "D-3", "D-4"], "B,D"),
 "K8": ("a later spouse's first year from the plan's month, and every later one too", "const m = contribMonthsTo(yr + 1, tl) - contribMonthsTo(yr, tl);", "const m = 13 - (tl.asOf.month || 1);", ["B-1", "D-2", "D-5"], "B,D"),
 "K9": ("a spouse's contributions counted on a plan for one", "mB = single ? 0 : contribMonthsTo(rB, tl), bon", "mB = contribMonthsTo(rB, tl), bon", ["B-1"], "B"),
 "K10": ("a later spouse counted to their own year at the start", "Math.min(rB0, rA) : rB0", "rB0 : rB0", ["B-1"], "B"),
 "K11": ("the employer's part of the bonus lost", "    tradEmpA: f.bonus,", "    tradEmpA: 0,", ["A-4"], "A"),
 "K12": ("the Withdrawal tab counts the contributions its own way", "const _accT = _accO.tradA + _accO.tradB, _accR", "const _accT = (_accO.tradA + _accO.tradB) * 12 / 11, _accR", ["A-7", "G-7"], "A,G"),
 "K13": ("the Monte Carlo pays a whole first quarter", "if (!retired) _planned += _primaryContrib * 3 * _fq;", "if (!retired) _planned += _primaryContrib * 3;", ["B-1", "F-3"], "B,F"),
 "K14": ("My Data's line in whole years", "_rA, _rB, single, _tlA);", "_rA, _rB, single, { asOf: { year: _tlA.asOf.year, month: 1 } });", ["G-1", "G-2"], "G"),
 "K15": ("My Data's line with a formula of its own", "const _moTxt = (n) =>", "const _yrsA = 3, _own = num(rothAMo) * 12 * _yrsA; const _moTxt = (n) =>", ["C-4"], "C"),
 "K16": ("My Data's line deaf to what is typed", "preA: monthly401k, rothA: num(rothAMo),", "preA: monthly401k, rothA: 0,", ["G-3", "G-4"], "G"),
 "K17": ("the line names the wrong month", "counted from {_MONTH_ABBR[(_tlA.asOf.month || 1) - 1]}", "counted from {_MONTH_ABBR[(_tlA.asOf.month || 1) % 12]}", ["G-1", "G-2"], "G"),
 "K18": ("“1 months”", 'const _moTxt = (n) => `${n} month${n === 1 ? "" : "s"}`;', "const _moTxt = (n) => `${n} months`;", ["G-5"], "G"),
 "K19": ("the accrual takes one year from another again", "  const f = contribFace({ preA: c.contribPreTaxA || 0,", "  const _y = rA - tl.asOfYear; const f = contribFace({ preA: c.contribPreTaxA || 0,", ["C-3"], "C"),
 "K20": ("a third place with the formula", "function openingAccrual(retireYr) {", "function _spare(tl) { return contribFace({}, 2029, 2029, false, tl); }\nfunction openingAccrual(retireYr) {", ["C-2", "F-3"], "C,F"),
 "K21": ("a sentence changed on the IRMAA tab", "means within $15K. The Roth", "means within $15K! The Roth", ["G-8"], "G"),
 "K22": ("the manual says twelve months", "up to eleven months too many", "up to twelve months too many", ["H-1"], "H"),
 "K23": ("a third place that counts the months", "function openingAccrual(retireYr) {", "function _spare(tl) { return contribMonthsTo(2029, tl); }\nfunction openingAccrual(retireYr) {", ["C-1", "F-3"], "C,F"),
 "K24": ("My Data's line says years again", "× the months to retirement, counted from ", "× the years to retirement, counted from ", ["C-5", "G-1"], "C,G"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
START = {p: md5(p) for p in (SRC, MOD, DOM)}; SAVED = {p: open(p, "rb").read() for p in (SRC, MOD, DOM)}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v669"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v669.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v669.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            n = ORIG.count(old)
            if n != 1: print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(SRC, "w", encoding="utf-8").write(ORIG.replace(old, new)); build()
        r = subprocess.run(["node", "t132_contrib_months.mjs", "v669"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T132_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t132 SUITE \(v669\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v669_months: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
