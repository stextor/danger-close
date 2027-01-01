#!/usr/bin/env python3
"""controls_v674_later_spouse_pay.py — negative controls for t137 (docs/SCOPE_D75_LATER_SPOUSE_PAY.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v674.jsx (the target occurs exactly once), rebuilds qa/app_v674.mjs and qa/dom_v674.cjs as mk_runfolder.sh builds them, runs
  t137 on the v674 leg, then RESTORES the files and hash-checks them. I1 mutates METHODOLOGY.md instead.
Run from the ROOT of a COPY of a v673 -> v674 run folder:  python3 qa/tools/controls_v674_later_spouse_pay.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v674.jsx"); MOD = os.path.join(QA, "app_v674.mjs"); DOM = os.path.join(QA, "dom_v674.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t137_later_spouse_pay.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v673.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v673 -> v674 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,E,F,G,H,N,K,W,I,P"),
 # the pay
 "K1": ("the salary does not count: v6.73", "function laterBPayMonthlyAt(yr) { return laterBWorksIn(yr) ?", "function laterBPayMonthlyAt(yr) { return laterBWorksIn(yr) && 0 ?", ["A-1", "A-4", "A-5", "A-6", "A-7", "B-6", "C-2", "D-1", "F-1"], "A,B,C,D,F"),
 "K2": ("it counts in the year B retires as well", "yr < (tl.targetRetireYearB || 0);", "yr <= (tl.targetRetireYearB || 0);", ["D-1", "D-6", "D-8"], "D"),
 "K3": ("it counts in years before the plan's own", "!!tl.asOfYear && yr >= tl.asOfYear && yr <", "!!tl.asOfYear && yr <", ["A-6"], "A"),
 "K4": ("it is added on top of a job row", "Math.max(0, moneyIn(salary) / 12 - laterBRowsMonthly(rows, yr));", "Math.max(0, moneyIn(salary) / 12);", ["C-1", "C-2", "C-3", "H-4", "H-5"], "C,H"),
 "K5": ("A's own job row takes from it", 's.kind === "work" && s.owner !== "A" && yr >=', 's.kind === "work" && yr >=', ["C-3"], "C"),
 "K6": ("a joint job row does not", 's.kind === "work" && s.owner !== "A" && yr >=', 's.kind === "work" && s.owner === "B" && yr >=', ["C-3"], "C"),
 "K7": ("it grows with inflation", 'opts.owner === "B")) sum += _pay;', 'opts.owner === "B")) sum += _pay * colaFactor;', ["A-6", "C-2", "F-1"], "A,C,F"),
 "K8": ("it is not a paycheck: no payroll tax", '!opts.se && (!opts.tax ||', 'opts.se == null && (!opts.tax ||', ["A-4", "A-5", "B-7", "F-1"], "A,B,F"),
 "K9": ("it answers for income that is not work", '(!opts.kind || opts.kind === "work") && opts.excludeKind !== "work" &&', '(!opts.kind || opts.kind === "work") &&', ["B-7"], "B"),
 "K10": ("it goes on after B's death", "if (_pay > 0 && aliveB && !opts.se", "if (_pay > 0 && !opts.se", ["B-7", "D-2"], "B,D"),
 "K11": ("the example's built-in wages are paid beside it", "if (!builtinWorkApplies() || laterBPayMonthlyAt(yr) > 0) return 0;", "if (!(getIncomeStreams().length === 0 && !PORTFOLIO.single && holdsExampleHoldings(PORTFOLIO))) return 0;", ["D-9"], "D"),
 # what comes out of it
 "K12": ("nothing comes out: v6.73's job row", "  return k > 0 ? { trad: trad * k, roth: roth * k, all: t * k } : _NO_OUT;", "  return _NO_OUT;", ["A-1", "A-2", "A-4", "A-5", "A-6", "B-1", "F-2"], "A,B,F"),
 "K13": ("more comes out than the pay", "const k = Math.min(1, 12 * laterBJobMonthlyAt(yr, colaFactor) / t);", "const k = laterBJobMonthlyAt(yr, colaFactor) > 0 ? 1 : 0;", ["B-2"], "B"),
 "K14": ("it comes out where no pay is entered", "const k = Math.min(1, 12 * laterBJobMonthlyAt(yr, colaFactor) / t);", "const k = 1;", ["B-4", "G-1"], "B,G"),
 "K15": ("the Roth part leaves taxable income too", "{ trad: trad * k, roth: roth * k, all: t * k }", "{ trad: t * k, roth: roth * k, all: t * k }", ["B-1", "F-2"], "B,F"),
 "K16": ("it comes out of payroll tax's wages on the Taxes tab when nothing is left", "payrollTax(work_y + _payOut.trad, workEarners(", "payrollTax(work_y, workEarners(", ["B-3"], "B"),
 "K17": ("…and in the Roth comparison", "      const fica = payrollTax(work + _payOut.trad, _earners,", "      const fica = payrollTax(work, _earners,", ["B-3"], "B"),
 "K18": ("the Roth comparison taxes the pay net but spends it whole", "* 12 - _payOut.all) * _q, _bill", "* 12) * _q, _bill", ["A-5", "B-1"], "A,B"),
 "K19": ("IRMAA's income is before the contribution", "colaFactor: _kY(yr) })) - laterBOutAt(yr, _kY(yr)).trad;   // v6.74", "colaFactor: _kY(yr) }));   // v6.74", ["A-4", "F-3"], "A,F"),
 "K20": ("the Withdrawal tab spends it whole", " * 12 - _payOut.all) * _share;\n            const streamsOrd_y", " * 12) * _share;\n            const streamsOrd_y", ["A-1", "D-7", "F-2"], "A,D,F"),
 "K21": ("Backtest and What Breaks spend it whole", "flat: flat - laterBOutAt(yr).all };", "flat };", ["A-6", "F-3"], "A,F"),
 "K22": ("a joint job row is not B's pay", 'streamsMonthlyAt(yr, colaFactor, { ...o, owner: "B" }) + streamsMonthlyAt(yr, colaFactor, { ...o, owner: "joint" });', 'streamsMonthlyAt(yr, colaFactor, { ...o, owner: "B" });', ["C-5", "F-2"], "C,F"),
 # the Monte Carlo
 "K23": ("the 30-year run spends it whole", "{ return contrib > 0 ? Math.min(contrib, laterBJobMonthlyAt(yr, colaFactor, opts)) : 0; }", "{ return 0; }", ["A-7", "B-2"], "A,B"),
 "K24": ("a path keeps the contributions after B dies on it", "_bPutIn(q, calYear, mortality && !_tl.single ? _dyB : Infinity);", "_bPutIn(q, calYear, Infinity);", ["D-3", "D-4"], "D"),
 "K25": ("the six-year run keeps them after B's projected death", "q < _spouseRetireQ && !(yr >= _bGoneYr) ? spouseContrib : 0;", "q < _spouseRetireQ ? spouseContrib : 0;", ["D-5"], "D"),
 # state tax
 "K26": ("Pennsylvania leaves the contribution out", "taxesDeferrals: true, reliefKinds:", "reliefKinds:", ["E-1", "E-3"], "E"),
 "K27": ("every state taxes it", "(trad > 0 && code && STATE_RULES[code] && STATE_RULES[code].taxesDeferrals) ? trad : 0;", "trad;", ["E-2"], "E"),
 "K28": ("the Roth comparison forgets Pennsylvania", "        retIncome: rmd + draw_y + conv, pen: pen, work: work + otherOrd + _wState,", "        retIncome: rmd + draw_y + conv, pen: pen, work: work + otherOrd,", ["E-1"], "E"),
 # the screens
 "K29": ("the Income tab has no card for B still working", "...(_bStopYM ? [_bStopYM] : [])].filter(", "].filter(", ["H-13"], "K"),
 "K30": ("a gap that outlasts the pay is priced at the first month's income", "const _gapMo = (m) => _bNetMo > 0 && m >= _bStopYM ?", "const _gapMo = (m) => _bNetMo > 0 && 0 ?", ["H-15"], "K"),
 "K31": ("the steady state counts the pay", "_allYrInc * 12 + 1, _bStopYM || 0);", "_allYrInc * 12 + 1);", ["H-14"], "K"),
 "K32": ("the notice does not end", "      laterPayV674: true,  // v6.74 (D-75, FI-1 (a)): always written", "      // v6.74 (D-75, FI-1 (a)): not written", ["H-11", "H-12"], "N"),
 "K33": ("the notice goes to every plan saved before", 'laterBPayRuns(_R).length ? "salary" : laterBOutYears(_R).length ? "row" : null; }', '"salary"; }', ["H-10"], "N"),
 "K34": ("My Data does not warn about Social Security", 'said.push(["ssa",', '[].push(["ssa",', ["H-2"], "H"),
 "K35": ("My Data does not say the money comes out of nothing", 'if (short.length) said.push(["short",', 'if (short.length) [].push(["short",', ["H-6", "H-7"], "H"),
 "K36": ("the Roth tab does not say it", '                    {(t => t && <div data-dc-later-pay="roth"', '                    {(t => 0 && <div data-dc-later-pay="roth"', ["H-16"], "K"),
 "K37": ("a couple who stop together are told too", "  return last >= projStart(retireYr, tl) ? last : null;", "  return Math.max(last, projStart(retireYr, tl));", ["H-19", "W-1"], "K,W"),
 "K38": ("Ask AI is not told", "${_works ? ` ${nameB} works on after", "${_works && 0 ? ` ${nameB} works on after", ["H-18"], "K"),
 "K39": ("the earnings limit falls behind the wage base", "const SS_EARNINGS_LIMIT = { year: 2027, amount: 25560 };", "const SS_EARNINGS_LIMIT = { year: 2026, amount: 24480 };", ["H-2", "H-2b"], "H"),
 "K40": ("the Field Manual still says pay is not modeled", "Through v6.73 the wages of a spouse who works on were left out unless you entered that work as a job row; see v6.74 above.", "The wages of a spouse who works on are not modeled.", ["I-1"], "I"),
 "I1": ("METHODOLOGY has no such section", "## The pay of a spouse who retires later (v6.74)", "## The pay of a spouse who retires later", ["I-2"], "I"),
 "P1": ("a new line is wider than a phone", "</head>", "<style>[data-dc-later-pay-notice]{min-width:700px}</style></head>", ["P-2"], "P"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
FILES = [SRC, MOD, os.path.join(QA, "app_v674.jsx"), DOM, PAGE, METH]
START = {p: md5(p) for p in FILES}; SAVED = {p: open(p, "rb").read() for p in FILES}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v674"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v674.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v674.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t137_later_spouse_pay.mjs", "v674"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T137_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t137 SUITE \(v674\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v674_later_spouse_pay: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
