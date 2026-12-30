#!/usr/bin/env python3
"""controls_v672_unspent_income.py — negative controls for t135 (docs/SCOPE_D91_UNSPENT_INCOME.md). REPO-ONLY (release-pinned).
Coverage DEMONSTRATED (OPERATIONS §B2): each planted defect must turn its named check(s) red.
  Each control mutates ./v672.jsx (the target occurs exactly once), rebuilds qa/app_v672.mjs and qa/dom_v672.cjs as mk_runfolder.sh builds them, runs
  t135 on the v672 leg, then RESTORES the files and hash-checks them. P1 and P2 mutate the built page instead, and I1 METHODOLOGY.md.
Run from the ROOT of a COPY of a v671 -> v672 run folder:  python3 qa/tools/controls_v672_unspent_income.py [K1 ...]
"""
import hashlib, os, re, subprocess, sys
ROOT = os.getcwd(); QA = os.path.join(ROOT, "qa")
SRC = os.path.join(ROOT, "v672.jsx"); MOD = os.path.join(QA, "app_v672.mjs"); DOM = os.path.join(QA, "dom_v672.cjs"); PAGE = os.path.join(ROOT, "index.html"); METH = os.path.join(QA, "METHODOLOGY.md") if os.path.exists(os.path.join(QA, "METHODOLOGY.md")) else os.path.join(ROOT, "METHODOLOGY.md")
for p in (SRC, MOD, DOM, os.path.join(QA, "t135_unspent_income.mjs"), os.path.join(QA, "mk_testable.sh"), os.path.join(ROOT, "v671.jsx")):
    if not os.path.exists(p): sys.exit(f"run from the ROOT of a COPY of a v671 -> v672 run folder (missing {p})")
ORIG = open(SRC, encoding="utf-8").read()
M = {   # name: (what is wrong, old text, new text, the checks that must turn red, the sections to run)
 "C0": ("unmutated", None, None, [], "A,B,C,D,E,F,G,H,W,P,I"),
 # the Roth comparison
 "K1": ("the accounts pay the whole bill again", "      let due = _fromSpare(tax + irmaa);", "      let due = tax + irmaa;", ["A-1", "A-2", "A-3", "A-4", "B-2", "C-1"], "A,B,C"),
 "K2": ("what pays the tax is still there to pay the lost credit", "const u = Math.min(_spare, Math.max(0, x)); _spare -= u; return x - u; };", "const u = Math.min(_spare, Math.max(0, x)); return x - u; };", ["A-5", "B-1"], "A,B"),
 "K3": ("the accounts pay a lost marketplace credit", "          const _lostS = _fromSpare(Math.max(0, lost));", "          const _lostS = Math.max(0, lost);", ["B-2"], "B"),
 "K4": ("…more is sold than that credit still needs", "_saleAca = _lostS + ltcgF(realizeGain(_saleAca,", "_saleAca = Math.max(0, lost) + ltcgF(realizeGain(_saleAca,", ["B-1"], "B"),
 "K5": ("Stay under IRMAA is not told that income pays the tax", "        const dueC = _billC - Math.min(_spare, _billC);", "        const dueC = _billC;", ["E-1"], "E"),
 "K6": ("…nor that it pays the lost credit", "- _subC) - _spareC);", "- _subC));", ["E-1"], "E"),
 "K7": ("…nor when the sale for that credit is worked out", "(baselineSubByYr[yr] || 0) - subY) - _spare);", "(baselineSubByYr[yr] || 0) - subY));", ["E-2"], "E"),
 "K8": ("a first year under way uses the whole year's income over", "          _spare = _left.months._spare / _part.share; }", "          }", ["A-4b"], "A"),
 "K9": ("…and reports the whole year's bill as paid", "(_spare0 - _spare) * (_part ? _part.share : 1);", "(_spare0 - _spare);", ["A-5", "B-1"], "A,B"),
 "K10": ("what is left is saved", "      let netFrac = conv > 0 ? convToRoth / conv : 1;", "      taxBal += _spare; _spare = 0;\n      let netFrac = conv > 0 ? convToRoth / conv : 1;", ["A-1", "B-1"], "A,B"),
 # the Monte Carlo
 "K11": ("a guardrail's cut counts as income", "return Math.max(0, income - Math.max(spending, planned)) * 3 * fq; }", "return Math.max(0, income - spending) * 3 * fq; }", ["A-9", "D-4", "G-1"], "A,D,G"),
 "K12": ("…a raise in spending is not taken off", "return Math.max(0, income - Math.max(spending, planned)) * 3 * fq; }", "return Math.max(0, income - planned) * 3 * fq; }", ["A-9"], "A"),
 "K13": ("…a part quarter counts whole", "return Math.max(0, income - Math.max(spending, planned)) * 3 * fq; }", "return Math.max(0, income - Math.max(spending, planned)) * 3; }", ["A-9"], "A"),
 "K14": ("savings pay the tax again", "return unspent > 0 ? Math.max(0, t - unspent) : t; }", "return t; }", ["A-6", "A-7", "A-10", "C-3", "D-1"], "A,C,D"),
 "K15": ("the same income pays the tax and the one-time cost", "Math.max(0, o - Math.max(0, unspent - qs.tax[q] * infl * fq)) : o; }", "Math.max(0, o - unspent) : o; }", ["A-6", "A-7", "A-10"], "A"),
 "K16": ("savings pay the one-time cost", "return unspent > 0 ? Math.max(0, o - Math.max(0, unspent - qs.tax[q] * infl * fq)) : o; }", "return o; }", ["A-6", "A-10", "D-2"], "A,D"),
 "K17": ("the 6-year planned path is not handed the income", "mcTaxCharge(_qs, q, plannedInfl, _fq, _unspent)", "mcTaxCharge(_qs, q, plannedInfl, _fq)", ["A-6", "F-1"], "A,F"),
 "K18": ("…nor the 6-year paths", "mcTaxCharge(_qs, q, inflationCum, _fq, _unspent); // v6.20 (D-40): the Taxes tab's tax, grown", "mcTaxCharge(_qs, q, inflationCum, _fq); // v6.20 (D-40): the Taxes tab's tax, grown", ["D-1", "F-1"], "D,F"),
 "K19": ("…nor the 30-year planned path", "mcTaxCharge(_qs, q, _plannedInfl, _fq, _unspent)", "mcTaxCharge(_qs, q, _plannedInfl, _fq)", ["A-6", "D-1", "F-1"], "A,D,F"),
 "K20": ("…nor the 30-year paths", "mcTaxCharge(_qs, q, inflationCum, _fq, _unspent); // v6.20 (D-40): the schedule", "mcTaxCharge(_qs, q, inflationCum, _fq); // v6.20 (D-40): the schedule", ["C-3", "D-1", "F-1"], "C,D,F"),
 "K21": ("…nor a 30-year path's one-time costs", "in the quarter each falls, grown with this path's inflation\n      portfolio -= mcOneTimeCharge(_qs, q, inflationCum, _fq, _unspent);", "in the quarter each falls, grown with this path's inflation\n      portfolio -= mcOneTimeCharge(_qs, q, inflationCum);", ["D-2", "F-1"], "D,F"),
 "K22": ("a 30-year path measures income against what the guardrail left", "adjMonthlyExp, baseMonthlyExp * inflationCum * livingAdj, _fq);", "adjMonthlyExp, adjMonthlyExp, _fq);", ["D-4", "F-2", "G-1"], "D,F,G"),
 "K23": ("…and a 6-year path", "adjMonthlyExp, baseMonthlyExp * inflationCum, _fq);", "adjMonthlyExp, adjMonthlyExp, _fq);", ["F-2", "G-1"], "F,G"),
 "K24": ("income over pays a care cost too", "        portfolio -= mcTaxCharge(_qs, q, inflationCum, _fq, _unspent); // v6.20 (D-40): the schedule", "        if (ltcShocks) portfolio += _unspent * .5;\n        portfolio -= mcTaxCharge(_qs, q, inflationCum, _fq, _unspent); // v6.20 (D-40): the schedule", ["D-3"], "D"),
 "K25": ("…and a what-if mortgage", "portfolio -= _vmMoPI * 3 * _fq;", "portfolio -= Math.max(0, _vmMoPI * 3 * _fq - _unspent);", ["D-3b"], "D"),
 # the page's line
 "K26": ("the Roth tab does not say so", '(unspentIncomeNote(retireYear, "roth"))}', '("")}', ["H-1", "H-3"], "H"),
 "K27": ("the Monte Carlo tab leaves the one-time cost out", 'tab === "montecarlo" ? ", then a one-time cost in the same quarter" : ""', 'tab === "mc" ? ", then a one-time cost in the same quarter" : ""', ["H-1"], "H"),
 "K28": ("every plan has the line", "  if (!n) return \"\";\n  return `Income is above", "  return `Income is above", ["H-4", "H-5", "H-6"], "H,W"),
 "K29": ("the count takes in years that are nearly over", "rows.filter(r => r.guaranteed - r.exp_y > 1)", "rows.filter(r => r.guaranteed - r.exp_y > -9000)", ["H-3"], "H"),
 "K30": ("a word changes for every plan", '{isRetired ? "Retired" : "Target"}: {retireYear}', '{isRetired ? "Retired already" : "Planned"}: {retireYear}', ["H-6"], "W"),
 # what must not move
 "K31": ("the Withdrawal tab saves what is left", "            const drawNeeded = Math.max(0, exp_y - guaranteed);", "            const drawNeeded = Math.max(0, exp_y - guaranteed); taxable += Math.max(0, guaranteed - exp_y);", ["G-2", "G-3"], "G"),
 "K32": ("another Monte Carlo function changes", "function mcTaxForYear(sched, yr) {", "function mcTaxForYear(sched, yr) { void 0;", ["G-3"], "G"),
 "K33": ("the Field Manual does not say it", "money a guardrail cut frees up is not counted as income", "money a guardrail cut frees up is counted", ["I-1"], "I"),
 # the built page, and METHODOLOGY
 "P1": ("the line runs off the page", "</head>", "<style>[data-dc-unspent-note]{position:relative;left:2000px}</style></head>", ["P-1"], "P"),
 "P2": ("the page is wider than a phone", "</head>", "<style>body{min-width:1400px}</style></head>", ["P-1"], "P"),
 "I1": ("METHODOLOGY has no such section", "## Income above spending (v6.72)", "## Income above spending", ["I-2"], "I"),
}
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()
FILES = [SRC, MOD, os.path.join(QA, "app_v672.jsx"), DOM, PAGE, METH]
START = {p: md5(p) for p in FILES}; SAVED = {p: open(p, "rb").read() for p in FILES}
def restore():
    for p, b in SAVED.items(): open(p, "wb").write(b)
def build():
    subprocess.run(["./qa/mk_testable.sh", "v672"], cwd=ROOT, check=True, capture_output=True)
    subprocess.run(["npx", "esbuild", "qa/dom_entry_v672.jsx", "--bundle", "--format=cjs", "--platform=browser", "--loader:.jsx=jsx", "--jsx=automatic", "--outfile=qa/dom_v672.cjs", "--log-level=error"], cwd=ROOT, check=True, capture_output=True)
want = sys.argv[1:] or list(M); good = 0; done = 0
for k in want:
    what, old, new, checks, sections = M[k]; done += 1
    try:
        if old is not None:
            f = PAGE if k[0] == "P" else METH if k[0] == "I" else SRC; t = open(f, encoding="utf-8").read(); n = t.count(old)
            if n < 1 or (n != 1 and k[0] != "P"): print(f"  ✗ {k} {what}: its target occurs {n} times, not once"); continue
            open(f, "w", encoding="utf-8").write(t.replace(old, new) if k[0] != "P" else new.join(t.rsplit(old, 1)))   # the page: its own closing tag is the last one
            if f == SRC: build()
        r = subprocess.run(["node", "t135_unspent_income.mjs", "v672"], cwd=QA, capture_output=True, text=True, timeout=2400, env={**os.environ, "T135_SECTIONS": sections})
    finally: restore()
    red = re.findall(r"✗ ([A-Z]-\d+[a-z]?)", r.stdout); tot = re.search(r"t135 SUITE \(v672\): (\d+) passed, (\d+) failed", r.stdout)
    ok = bool(tot) and ((not checks and tot.group(2) == "0" and not red) or (bool(checks) and all(c in red for c in checks)))
    good += ok; print(f"  {'✓' if ok else '✗'} {k} {what}: {'silent' if not red else 'red ' + ' '.join(red)}{'' if ok else ' — expected ' + (' '.join(checks) or 'silence') + ('' if tot else ' (the suite did not finish)')}", flush=True)
same = all(md5(p) == h for p, h in START.items())
print(f"controls_v672_unspent_income: {good} of {done} as expected; files restored: {'YES' if same else 'NO'}"); sys.exit(0 if good == done and same else 1)
